import { describe, expect, it } from 'vitest';
import { parseEnv } from './env';

const valid = {
  VITE_SUPABASE_URL: 'https://example.supabase.co',
  VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test',
};

describe('parseEnv', () => {
  it('accepts valid values and trims whitespace', () => {
    expect(parseEnv({ ...valid, VITE_SUPABASE_URL: ` ${valid.VITE_SUPABASE_URL} ` })).toEqual({
      ok: true,
      env: {
        supabaseUrl: valid.VITE_SUPABASE_URL,
        supabasePublishableKey: valid.VITE_SUPABASE_PUBLISHABLE_KEY,
      },
    });
  });

  it('reports every missing variable', () => {
    expect(parseEnv({})).toEqual({
      ok: false,
      invalid: ['VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY'],
    });
  });

  it.each(['not a url', 'ftp://example.com'])('rejects the URL %s', (url) => {
    expect(parseEnv({ ...valid, VITE_SUPABASE_URL: url })).toEqual({
      ok: false,
      invalid: ['VITE_SUPABASE_URL'],
    });
  });
});
