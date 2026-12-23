-- T2.2: row level security, column privileges and the image bucket.

-- Supabase may grant broad defaults, so start from nothing and add only what is needed.
revoke all on all tables in schema public from anon, authenticated;
revoke all on schema private from public, anon, authenticated;
revoke execute on all functions in schema private from public, anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke execute on functions from anon, authenticated;
alter default privileges revoke execute on functions from public;

-- Security definer: reads membership without triggering the policies that call it.
create function private.is_household_member(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.household_members
    where household_id = target and user_id = auth.uid()
  );
$$;

create function private.is_household_owner(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.household_members
    where household_id = target and user_id = auth.uid() and role = 'owner'
  );
$$;

grant usage on schema private to authenticated;
grant execute on function private.is_household_member(uuid) to authenticated;
grant execute on function private.is_household_owner(uuid) to authenticated;

alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.household_invitations enable row level security;
alter table public.storage_locations enable row level security;
alter table public.products enable row level security;
alter table public.shopping_list_items enable row level security;
alter table public.activity_logs enable row level security;
alter table public.assistant_usage enable row level security;

-- household_id is never in an UPDATE grant, so a row cannot move between households.

grant select, update (name) on public.households to authenticated;
create policy "members read" on public.households for select to authenticated
  using (private.is_household_member(id));
create policy "owners rename" on public.households for update to authenticated
  using (private.is_household_owner(id)) with check (private.is_household_owner(id));

grant select on public.household_members to authenticated;
create policy "members read" on public.household_members for select to authenticated
  using (private.is_household_member(household_id));

-- code_hash is deliberately not readable.
grant select (id, household_id, created_by, expires_at, used_at, created_at), delete
  on public.household_invitations to authenticated;
create policy "owners read" on public.household_invitations for select to authenticated
  using (private.is_household_owner(household_id));
create policy "owners cancel" on public.household_invitations for delete to authenticated
  using (private.is_household_owner(household_id));

grant select, insert (household_id, name), update (name), delete
  on public.storage_locations to authenticated;
create policy "members manage" on public.storage_locations for all to authenticated
  using (private.is_household_member(household_id))
  with check (private.is_household_member(household_id));

grant select, delete,
  insert (household_id, name, category, quantity, unit, location_id, minimum_quantity, image_url),
  update (name, category, quantity, unit, location_id, minimum_quantity, image_url)
  on public.products to authenticated;
create policy "members manage" on public.products for all to authenticated
  using (private.is_household_member(household_id))
  with check (private.is_household_member(household_id));

-- is_purchased changes only through confirm_purchase (SHOP-5).
grant select, delete, insert (household_id, product_id, product_name, quantity), update (quantity)
  on public.shopping_list_items to authenticated;
create policy "members read" on public.shopping_list_items for select to authenticated
  using (private.is_household_member(household_id));
create policy "members add" on public.shopping_list_items for insert to authenticated
  with check (private.is_household_member(household_id));
create policy "members edit open items" on public.shopping_list_items for update to authenticated
  using (private.is_household_member(household_id) and not is_purchased)
  with check (private.is_household_member(household_id));
create policy "members remove open items" on public.shopping_list_items for delete to authenticated
  using (private.is_household_member(household_id) and not is_purchased);

grant select on public.activity_logs to authenticated;
create policy "members read" on public.activity_logs for select to authenticated
  using (private.is_household_member(household_id));

grant select on public.assistant_usage to authenticated;
create policy "own usage" on public.assistant_usage for select to authenticated
  using (user_id = (select auth.uid()));

-- INV-7: private images at {household_id}/{uuid}.{ext}, up to 5MB.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', false, 5242880,
        array['image/jpeg', 'image/png', 'image/webp']);

-- Compared as text: casting an arbitrary folder name to uuid could raise an error.
create function private.can_access_image(object_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.household_members
    where user_id = auth.uid() and household_id::text = split_part(object_name, '/', 1)
  );
$$;
grant execute on function private.can_access_image(text) to authenticated;

create policy "product images: members read" on storage.objects for select to authenticated
  using (bucket_id = 'product-images' and private.can_access_image(name));
create policy "product images: members add" on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and private.can_access_image(name));
create policy "product images: members remove" on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and private.can_access_image(name));
