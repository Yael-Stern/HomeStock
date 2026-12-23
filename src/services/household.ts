import { AppError, toAppError } from '@/lib/errors';
import { getSupabase } from '@/lib/supabase';

export type Role = 'owner' | 'member';

export interface Household {
  id: string;
  name: string;
  role: Role;
}

export interface Member {
  userId: string;
  displayName: string;
  role: Role;
}

export interface Invitation {
  id: string;
  expiresAt: string;
}

const toRole = (value: string): Role => (value === 'owner' ? 'owner' : 'member');

/** Resolves to null when the user has not created or joined a household yet. */
export async function getMyHousehold(userId: string): Promise<Household | null> {
  const db = getSupabase();
  const membership = await db
    .from('household_members')
    .select('household_id, role')
    .eq('user_id', userId)
    .maybeSingle();
  if (membership.error) throw toAppError(membership.error);
  if (!membership.data) return null;

  const { household_id: id, role } = membership.data;
  const household = await db.from('households').select('name').eq('id', id).maybeSingle();
  if (household.error) throw toAppError(household.error);
  // Removed between the two requests.
  if (!household.data) return null;
  return { id, name: household.data.name, role: toRole(role) };
}

export async function createHousehold(name: string): Promise<void> {
  const { error } = await getSupabase().rpc('create_household', { name: name.trim() });
  if (error) throw toAppError(error);
}

export async function joinHousehold(code: string): Promise<void> {
  const { error } = await getSupabase().rpc('join_household', { code });
  if (error) throw toAppError(error);
}

export async function renameHousehold(id: string, name: string): Promise<void> {
  const { data, error } = await getSupabase()
    .from('households')
    .update({ name: name.trim() })
    .eq('id', id)
    .select('id');
  if (error) throw toAppError(error);
  if (data.length === 0) throw new AppError('forbidden');
}

export async function leaveHousehold(confirmDelete: boolean): Promise<void> {
  const { error } = await getSupabase().rpc('leave_household', { confirm_delete: confirmDelete });
  if (error) throw toAppError(error);
}

export async function listMembers(): Promise<Member[]> {
  const { data, error } = await getSupabase().rpc('list_household_members');
  if (error) throw toAppError(error);
  return data.map((row) => ({
    userId: row.user_id,
    displayName: row.display_name,
    role: toRole(row.role),
  }));
}

export async function removeMember(userId: string): Promise<void> {
  const { error } = await getSupabase().rpc('remove_member', { member_id: userId });
  if (error) throw toAppError(error);
}

export async function makeOwner(userId: string): Promise<void> {
  const { error } = await getSupabase().rpc('set_member_role', {
    member_id: userId,
    new_role: 'owner',
  });
  if (error) throw toAppError(error);
}

export async function listActiveInvitations(householdId: string): Promise<Invitation[]> {
  const { data, error } = await getSupabase()
    .from('household_invitations')
    .select('id, expires_at')
    .eq('household_id', householdId)
    .is('used_at', null)
    .gt('expires_at', new Date().toISOString())
    .order('created_at');
  if (error) throw toAppError(error);
  return data.map((row) => ({ id: row.id, expiresAt: row.expires_at }));
}

/** Resolves to the code, which cannot be read again later. */
export async function createInvitation(): Promise<string> {
  const { data, error } = await getSupabase().rpc('create_invitation');
  if (error) throw toAppError(error);
  return data;
}

export async function cancelInvitation(id: string): Promise<void> {
  const { error } = await getSupabase().from('household_invitations').delete().eq('id', id);
  if (error) throw toAppError(error);
}
