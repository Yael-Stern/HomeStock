import type { Activity } from '@/domain/activity';
import { toAppError } from '@/lib/errors';
import { getSupabase } from '@/lib/supabase';

/** The latest changes first. */
export async function listProductActivity(productId: string, limit = 20): Promise<Activity[]> {
  const { data, error } = await getSupabase()
    .from('activity_logs')
    .select('*')
    .eq('product_id', productId)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw toAppError(error);
  return data.map((row) => ({
    id: row.id,
    action: row.action === 'created' || row.action === 'deleted' ? row.action : 'updated',
    userId: row.user_id,
    oldValue: row.old_value,
    newValue: row.new_value,
    createdAt: row.created_at,
  }));
}
