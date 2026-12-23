import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './database.types';
import { envResult } from './env';
import { AppError } from './errors';

let client: SupabaseClient<Database> | undefined;

/** Created on first use so the app can still render its setup screen without configuration. */
export function getSupabase(): SupabaseClient<Database> {
  if (!envResult.ok) throw new AppError('not_configured');
  client ??= createClient<Database>(
    envResult.env.supabaseUrl,
    envResult.env.supabasePublishableKey,
  );
  return client;
}
