import type { Session } from '@supabase/supabase-js';
import { createContext, use } from 'react';

/** `undefined` until the stored session has been read. */
export const AuthContext = createContext<Session | null | undefined>(undefined);

export function useSession(): Session | null | undefined {
  return use(AuthContext);
}
