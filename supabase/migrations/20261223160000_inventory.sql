-- T3.2, T3.7: atomic quantity changes and live updates.

-- Relative, so two members updating at once never overwrite each other (INV-3).
-- Runs with the caller's rights: row level security decides which products are reachable.
create function public.adjust_product_quantity(product_id uuid, delta numeric) returns numeric
language plpgsql security invoker set search_path = '' as $$
declare
  result numeric;
begin
  update public.products p set quantity = p.quantity + delta
  where p.id = adjust_product_quantity.product_id
  returning p.quantity into result;
  if not found then
    raise exception 'product not found' using errcode = 'P0002';
  end if;
  return result;
end;
$$;

revoke execute on function public.adjust_product_quantity(uuid, numeric) from public, anon;
grant execute on function public.adjust_product_quantity(uuid, numeric) to authenticated;

alter publication supabase_realtime add table
  public.products, public.shopping_list_items, public.household_members, public.storage_locations;
