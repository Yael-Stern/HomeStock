import { PGlite } from '@electric-sql/pglite';

const migrations = import.meta.glob<string>('../migrations/*.sql', {
  query: '?raw',
  import: 'default',
  eager: true,
});

/** The parts of Supabase that the migrations rely on, including its broad default grants. */
const supabaseStub = `
  create role anon nologin;
  create role authenticated nologin;
  create publication supabase_realtime;
  create schema auth;
  create table auth.users (id uuid primary key, raw_user_meta_data jsonb not null default '{}');
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated;
  create schema storage;
  create table storage.buckets (
    id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]
  );
  create table storage.objects (
    id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets, name text
  );
  alter table storage.objects enable row level security;
  grant usage on schema storage to anon, authenticated;
  grant all on storage.objects to anon, authenticated;
  grant usage on schema public to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant execute on functions to anon, authenticated;
`;

type Row = Record<string, unknown>;

export interface TestDatabase {
  /** Runs one statement as a signed-in user, or as an anonymous visitor for `null`. */
  as: (userId: string | null, sql: string, params?: unknown[]) => Promise<Row[]>;
  /** Runs one statement with full rights, for setup and for checking what was stored. */
  admin: (sql: string, params?: unknown[]) => Promise<Row[]>;
  addUser: (displayName: string) => Promise<string>;
  /** Deletes all rows. Much faster than building a new database for every test. */
  reset: () => Promise<void>;
}

export async function createTestDatabase(): Promise<TestDatabase> {
  const db = await PGlite.create();
  await db.exec(supabaseStub);
  for (const path of Object.keys(migrations).toSorted()) {
    await db.exec(migrations[path] ?? '');
  }

  const admin: TestDatabase['admin'] = async (sql, params) =>
    (await db.query<Row>(sql, params)).rows;

  return {
    admin,
    as: (userId, sql, params) =>
      db.transaction(async (tx) => {
        await tx.query(`select set_config('request.jwt.claim.sub', $1, true)`, [userId ?? '']);
        await tx.exec(`set local role ${userId ? 'authenticated' : 'anon'}`);
        return (await tx.query<Row>(sql, params)).rows;
      }),
    reset: async () => {
      await admin('truncate auth.users, public.households cascade');
    },
    addUser: async (displayName) => {
      const id = crypto.randomUUID();
      await admin('insert into auth.users values ($1, $2)', [id, { display_name: displayName }]);
      return id;
    },
  };
}
