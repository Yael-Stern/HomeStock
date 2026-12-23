import { getSupabase } from '@/lib/supabase';

export type LiveTable =
  | 'products'
  | 'shopping_list_items'
  | 'household_members'
  | 'storage_locations';

/**
 * Calls `onChange` after any change the user may see, and after a reconnection.
 * Events are only a signal: the data itself is always loaded again through RLS.
 */
export function watchTable(table: LiveTable, onChange: () => void): () => void {
  const db = getSupabase();
  let wasConnected = false;
  const channel = db
    // Unique, because several components may watch the same table.
    .channel(`${table}:${crypto.randomUUID()}`)
    .on('postgres_changes', { event: '*', schema: 'public', table }, onChange)
    .subscribe((status) => {
      if (status !== 'SUBSCRIBED') return;
      if (wasConnected) onChange();
      wasConnected = true;
    });
  return () => void db.removeChannel(channel);
}
