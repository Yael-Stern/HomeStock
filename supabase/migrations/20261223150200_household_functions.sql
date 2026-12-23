-- T2.3: household and invitation functions.
--
-- Error codes, translated in src/lib/errors.ts:
--   HS001 the user already belongs to a household
--   HS002 the invitation is wrong, used or expired (deliberately not told apart)
--   HS003 the household would be left without an owner
--   HS004 the last member is leaving and has not confirmed deletion
--
-- Functions that change membership lock the household row first, so two concurrent calls
-- cannot both pass the "is there another owner" check.

create function private.require_user() returns uuid
language plpgsql stable set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;
  return auth.uid();
end;
$$;

-- Locks the caller's household and returns its id, or fails if the caller is not an owner.
create function private.lock_owned_household() returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  caller uuid := private.require_user();
  target uuid;
begin
  select household_id into target from public.household_members where user_id = caller;
  perform 1 from public.households where id = target for update;
  if target is null or not private.is_household_owner(target) then
    raise exception 'owner role required' using errcode = '42501';
  end if;
  return target;
end;
$$;

create function private.hash_invitation_code(code text) returns text
language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to(upper(regexp_replace(code, '[\s-]', '', 'g')), 'UTF8')), 'hex');
$$;

create function public.create_household(name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  caller uuid := private.require_user();
  new_id uuid;
begin
  insert into public.households (name) values (trim(create_household.name)) returning id into new_id;
  begin
    insert into public.household_members (household_id, user_id, role)
    values (new_id, caller, 'owner');
  exception when unique_violation then
    raise exception 'already in a household' using errcode = 'HS001';
  end;
  insert into public.storage_locations (household_id, name)
  select new_id, unnest(array['מטבח', 'מזווה', 'מקרר', 'מקפיא', 'מחסן']);
  return new_id;
end;
$$;

-- Returns the code once; only its hash is stored.
create function public.create_invitation() returns text
language plpgsql security definer set search_path = '' as $$
declare
  target uuid := private.lock_owned_household();
  -- 32 symbols without the look-alikes 0/O and 1/I: 10 of them carry 50 random bits.
  alphabet constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  bytes bytea := sha256(convert_to(gen_random_uuid()::text || gen_random_uuid()::text, 'UTF8'));
  code text := '';
begin
  for i in 0..9 loop
    code := code || substr(alphabet, get_byte(bytes, i) % 32 + 1, 1);
  end loop;
  insert into public.household_invitations (household_id, code_hash, created_by)
  values (target, private.hash_invitation_code(code), auth.uid());
  return code;
end;
$$;

create function public.join_household(code text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  caller uuid := private.require_user();
  invitation public.household_invitations;
begin
  select * into invitation from public.household_invitations
  where code_hash = private.hash_invitation_code(join_household.code)
    and used_at is null and expires_at > now()
  for update;
  if not found then
    raise exception 'invalid invitation' using errcode = 'HS002';
  end if;

  begin
    insert into public.household_members (household_id, user_id)
    values (invitation.household_id, caller);
  exception when unique_violation then
    raise exception 'already in a household' using errcode = 'HS001';
  end;
  update public.household_invitations set used_at = now(), used_by = caller
  where id = invitation.id;
  return invitation.household_id;
end;
$$;

create function public.list_household_members()
returns table (user_id uuid, display_name text, role text, joined_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select m.user_id,
         -- User-editable metadata, so it is bounded here.
         coalesce(nullif(left(trim(u.raw_user_meta_data ->> 'display_name'), 60), ''), 'ללא שם'),
         m.role,
         m.created_at
  from public.household_members m
  join auth.users u on u.id = m.user_id
  where private.is_household_member(m.household_id)
  order by m.created_at, m.user_id;
$$;

create function public.remove_member(member_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  target uuid := private.lock_owned_household();
begin
  if member_id = auth.uid() then
    raise exception 'use leave_household' using errcode = '42501';
  end if;
  delete from public.household_members where household_id = target and user_id = member_id;
  if not found then
    raise exception 'member not found' using errcode = 'P0002';
  end if;
end;
$$;

create function public.set_member_role(member_id uuid, new_role text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  target uuid := private.lock_owned_household();
begin
  update public.household_members set role = new_role
  where household_id = target and user_id = member_id;
  if not found then
    raise exception 'member not found' using errcode = 'P0002';
  end if;
  if not exists (
    select 1 from public.household_members where household_id = target and role = 'owner'
  ) then
    raise exception 'an owner is required' using errcode = 'HS003';
  end if;
end;
$$;

create function public.leave_household(confirm_delete boolean default false) returns void
language plpgsql security definer set search_path = '' as $$
declare
  caller uuid := private.require_user();
  target uuid;
begin
  select household_id into target from public.household_members where user_id = caller;
  if target is null then
    raise exception 'not in a household' using errcode = 'P0002';
  end if;
  perform 1 from public.households where id = target for update;

  if not exists (
    select 1 from public.household_members where household_id = target and user_id <> caller
  ) then
    if not confirm_delete then
      raise exception 'confirmation required' using errcode = 'HS004';
    end if;
    delete from public.households where id = target;
    return;
  end if;

  delete from public.household_members where household_id = target and user_id = caller;
  if not exists (
    select 1 from public.household_members where household_id = target and role = 'owner'
  ) then
    raise exception 'an owner is required' using errcode = 'HS003';
  end if;
end;
$$;

revoke execute on all functions in schema public from public, anon;
revoke execute on function
  private.require_user(), private.lock_owned_household(), private.hash_invitation_code(text)
  from public, anon, authenticated;
grant execute on function
  public.create_household(text), public.create_invitation(), public.join_household(text),
  public.list_household_members(), public.remove_member(uuid),
  public.set_member_role(uuid, text), public.leave_household(boolean)
  to authenticated;
