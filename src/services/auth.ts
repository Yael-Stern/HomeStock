import type { Session } from '@supabase/supabase-js';
import { AppError, toAppError } from '@/lib/errors';
import { getSupabase } from '@/lib/supabase';

/** Reports the current session immediately, and again on every change. */
export function watchSession(onChange: (session: Session | null) => void): () => void {
  const { data } = getSupabase().auth.onAuthStateChange((_event, session) => onChange(session));
  return () => data.subscription.unsubscribe();
}

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await getSupabase().auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw toAppError(error);
}

/** Resolves to whether the user must confirm their email before signing in. */
export async function signUp(
  displayName: string,
  email: string,
  password: string,
): Promise<{ needsConfirmation: boolean }> {
  const { data, error } = await getSupabase().auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: { display_name: displayName.trim() },
      emailRedirectTo: window.location.origin,
    },
  });
  if (error) throw toAppError(error);
  return { needsConfirmation: data.session === null };
}

export async function signOut(): Promise<void> {
  // Local scope also works when the server session is already gone.
  const { error } = await getSupabase().auth.signOut({ scope: 'local' });
  if (error) throw toAppError(error);
}

export async function requestPasswordReset(email: string): Promise<void> {
  const { error } = await getSupabase().auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${window.location.origin}/reset-password`,
  });
  if (!error) return;
  const appError = toAppError(error);
  // Only network failures are shown: any other answer could reveal that the email is registered.
  if (appError.code === 'network') throw appError;
}

export async function updatePassword(password: string): Promise<void> {
  const { data, error } = await getSupabase().auth.updateUser({ password });
  if (error) throw toAppError(error);
  if (!data.user) throw new AppError('unauthenticated');
}
