import { AppError, toAppError } from '@/lib/errors';
import { getSupabase } from '@/lib/supabase';

export interface StorageLocation {
  id: string;
  name: string;
}

export async function listLocations(householdId: string): Promise<StorageLocation[]> {
  const { data, error } = await getSupabase()
    .from('storage_locations')
    .select('id, name')
    .eq('household_id', householdId)
    .order('name');
  if (error) throw toAppError(error);
  return data;
}

export async function addLocation(householdId: string, name: string): Promise<void> {
  const { error } = await getSupabase()
    .from('storage_locations')
    .insert({ household_id: householdId, name: name.trim() });
  if (error) throw toAppError(error);
}

export async function renameLocation(id: string, name: string): Promise<void> {
  const { data, error } = await getSupabase()
    .from('storage_locations')
    .update({ name: name.trim() })
    .eq('id', id)
    .select('id');
  if (error) throw toAppError(error);
  if (data.length === 0) throw new AppError('not_found');
}

export async function deleteLocation(id: string): Promise<void> {
  const { error } = await getSupabase().from('storage_locations').delete().eq('id', id);
  if (error) throw toAppError(error);
}
