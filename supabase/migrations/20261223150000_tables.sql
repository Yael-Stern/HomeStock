-- T2.1: tables, constraints, indexes and triggers.

create schema if not exists private;

create table public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 80),
  created_at timestamptz not null default now()
);

create table public.household_members (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  -- Unique: a user belongs to one household in this version (HH-1).
  user_id uuid not null unique references auth.users (id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  created_at timestamptz not null default now()
);
create index on public.household_members (household_id);

create table public.household_invitations (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  code_hash text not null unique,
  created_by uuid references auth.users (id) on delete set null,
  expires_at timestamptz not null default now() + interval '7 days',
  used_at timestamptz,
  used_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index on public.household_invitations (household_id);

create table public.storage_locations (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 40),
  created_at timestamptz not null default now(),
  unique (household_id, id)
);
create unique index storage_locations_name_key
  on public.storage_locations (household_id, lower(trim(name)));

create table public.products (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 120),
  category text not null check (char_length(trim(category)) between 1 and 60),
  quantity numeric(12, 3) not null default 0 check (quantity >= 0),
  unit text not null check (unit in ('unit', 'package', 'kg', 'g', 'l', 'ml')),
  location_id uuid not null,
  minimum_quantity numeric(12, 3) not null default 0 check (minimum_quantity >= 0),
  -- A path in the private bucket, not a URL.
  image_url text check (image_url like household_id::text || '/%'),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (household_id, id),
  -- Composite, so a location of another household can never be referenced.
  constraint products_location_fkey foreign key (household_id, location_id)
    references public.storage_locations (household_id, id)
);
create index on public.products (household_id, location_id);

create table public.shopping_list_items (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  product_id uuid,
  product_name text not null check (char_length(trim(product_name)) between 1 and 120),
  quantity numeric(12, 3) not null default 1 check (quantity > 0),
  is_purchased boolean not null default false,
  purchased_at timestamptz,
  purchased_by uuid references auth.users (id) on delete set null,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  check (is_purchased = (purchased_at is not null)),
  foreign key (household_id, product_id)
    references public.products (household_id, id) on delete set null (product_id)
);
create index on public.shopping_list_items (household_id, is_purchased, purchased_at);
create index on public.shopping_list_items (household_id, product_id);
-- SHOP-3: one open item per product, and one open manual item per name.
create unique index shopping_list_items_open_product_key
  on public.shopping_list_items (household_id, product_id)
  where not is_purchased and product_id is not null;
create unique index shopping_list_items_open_manual_key
  on public.shopping_list_items (household_id, lower(trim(product_name)))
  where not is_purchased and product_id is null;

create table public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  product_id uuid references public.products (id) on delete set null,
  action text not null check (action in ('created', 'updated', 'deleted')),
  old_value jsonb,
  new_value jsonb,
  created_at timestamptz not null default now()
);
create index on public.activity_logs (household_id, created_at desc);
create index on public.activity_logs (product_id, created_at desc);

create table public.assistant_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  usage_date date not null default current_date,
  message_count integer not null default 0 check (message_count >= 0),
  primary key (user_id, usage_date)
);

create function private.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := clock_timestamp();
  return new;
end;
$$;

create trigger products_set_updated_at before update on public.products
  for each row execute function private.set_updated_at();

-- NFR-3. Runs as the owner because users have no write access to the log.
create function private.log_product_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    insert into public.activity_logs (household_id, user_id, product_id, action, new_value)
    values (new.household_id, auth.uid(), new.id, 'created', to_jsonb(new));
  elsif tg_op = 'UPDATE' then
    if to_jsonb(old) - 'updated_at' is distinct from to_jsonb(new) - 'updated_at' then
      insert into public.activity_logs
        (household_id, user_id, product_id, action, old_value, new_value)
      values (new.household_id, auth.uid(), new.id, 'updated', to_jsonb(old), to_jsonb(new));
    end if;
  elsif exists (select 1 from public.households where id = old.household_id) then
    -- Skipped when the whole household is being deleted, together with its log.
    insert into public.activity_logs (household_id, user_id, action, old_value)
    values (old.household_id, auth.uid(), 'deleted', to_jsonb(old));
  end if;
  return null;
end;
$$;

create trigger products_log_change after insert or update or delete on public.products
  for each row execute function private.log_product_change();

-- INV-4: the open item goes with the product; purchases stay as history.
create function private.remove_open_shopping_item() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.shopping_list_items
  where household_id = old.household_id and product_id = old.id and not is_purchased;
  return old;
end;
$$;

create trigger products_remove_open_item before delete on public.products
  for each row execute function private.remove_open_shopping_item();
