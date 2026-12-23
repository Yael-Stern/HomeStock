export interface AppEnv {
  supabaseUrl: string;
  supabasePublishableKey: string;
}

export type EnvResult = { ok: true; env: AppEnv } | { ok: false; invalid: string[] };

function isHttpUrl(value: string): boolean {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

/** Returns the names of missing or malformed variables instead of throwing. */
export function parseEnv(source: Record<string, unknown>): EnvResult {
  const read = (name: string) => {
    const value = source[name];
    return typeof value === 'string' ? value.trim() : '';
  };

  const supabaseUrl = read('VITE_SUPABASE_URL');
  const supabasePublishableKey = read('VITE_SUPABASE_PUBLISHABLE_KEY');

  const invalid: string[] = [];
  if (!isHttpUrl(supabaseUrl)) invalid.push('VITE_SUPABASE_URL');
  if (!supabasePublishableKey) invalid.push('VITE_SUPABASE_PUBLISHABLE_KEY');

  return invalid.length > 0
    ? { ok: false, invalid }
    : { ok: true, env: { supabaseUrl, supabasePublishableKey } };
}

export const envResult = parseEnv(import.meta.env);
