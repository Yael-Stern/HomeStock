import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestDatabase, type TestDatabase } from './database';

let db: TestDatabase;
let owner: string;
let guest: string;

const createHousehold = async (user: string, name = 'כהן') =>
  (await db.as(user, 'select create_household($1) as id', [name]))[0]?.id as string;
const invite = async (user: string) =>
  (await db.as(user, 'select create_invitation() as code'))[0]?.code as string;
const join = (user: string, code: string) => db.as(user, 'select join_household($1)', [code]);
const memberCount = async () =>
  (await db.admin('select count(*)::int as n from household_members'))[0]?.n;

beforeAll(async () => {
  db = await createTestDatabase();
});

beforeEach(async () => {
  await db.reset();
  owner = await db.addUser('רות');
  guest = await db.addUser('דוד');
});

describe('create_household', () => {
  it('creates the household, its owner and the default locations', async () => {
    await createHousehold(owner);
    expect(await db.as(owner, 'select display_name, role from list_household_members()')).toEqual([
      { display_name: 'רות', role: 'owner' },
    ]);
    expect(await db.as(owner, 'select name from storage_locations')).toHaveLength(5);
  });

  it('leaves nothing behind when the user already has a household', async () => {
    await createHousehold(owner);
    await expect(createHousehold(owner)).rejects.toMatchObject({ code: 'HS001' });
    expect(await db.admin('select * from households')).toHaveLength(1);
  });

  it('rejects a blank name', async () => {
    await expect(createHousehold(owner, '   ')).rejects.toMatchObject({ code: '23514' });
  });
});

describe('invitations', () => {
  beforeEach(() => createHousehold(owner));

  it('lets a guest join once, ignoring case, spaces and hyphens', async () => {
    const code = await invite(owner);
    expect(code).toMatch(/^[2-9A-HJ-NP-Z]{10}$/);
    await join(guest, ` ${code.slice(0, 5).toLowerCase()}-${code.slice(5)} `);
    expect(await memberCount()).toBe(2);

    const third = await db.addUser('שרה');
    await expect(join(third, code)).rejects.toMatchObject({ code: 'HS002' });
  });

  it('gives the same error for wrong, expired and cancelled codes', async () => {
    await expect(join(guest, 'AAAAAAAAAA')).rejects.toMatchObject({ code: 'HS002' });

    const expired = await invite(owner);
    await db.admin(`update household_invitations set expires_at = now() - interval '1 second'`);
    await expect(join(guest, expired)).rejects.toMatchObject({ code: 'HS002' });

    const cancelled = await invite(owner);
    await db.as(owner, 'delete from household_invitations');
    await expect(join(guest, cancelled)).rejects.toMatchObject({ code: 'HS002' });
  });

  it('keeps the invitation usable when the joining user already has a household', async () => {
    const code = await invite(owner);
    await createHousehold(guest, 'לוי');
    await expect(join(guest, code)).rejects.toMatchObject({ code: 'HS001' });
    await join(await db.addUser('שרה'), code);
  });

  it('is limited to owners, and the hash is never readable', async () => {
    await join(guest, await invite(owner));
    await expect(invite(guest)).rejects.toMatchObject({ code: '42501' });
    expect(await db.as(guest, 'select id from household_invitations')).toEqual([]);
    await expect(db.as(owner, 'select code_hash from household_invitations')).rejects.toMatchObject({
      code: '42501',
    });
  });
});

describe('member management', () => {
  beforeEach(async () => {
    await createHousehold(owner);
    await join(guest, await invite(owner));
  });

  it('blocks a removed member immediately', async () => {
    await db.as(owner, 'select remove_member($1)', [guest]);
    expect(await db.as(guest, 'select * from households')).toEqual([]);
    expect(await db.as(guest, 'select * from list_household_members()')).toEqual([]);
  });

  it('refuses management by a regular member', async () => {
    const calls: Array<[string, unknown[]]> = [
      ['select remove_member($1)', [owner]],
      ['select set_member_role($1, $2)', [guest, 'owner']],
    ];
    for (const [sql, params] of calls) {
      await expect(db.as(guest, sql, params)).rejects.toMatchObject({ code: '42501' });
    }
  });

  it('keeps an owner in the household at all times', async () => {
    await expect(db.as(owner, 'select leave_household(true)')).rejects.toMatchObject({
      code: 'HS003',
    });
    await expect(
      db.as(owner, 'select set_member_role($1, $2)', [owner, 'member']),
    ).rejects.toMatchObject({ code: 'HS003' });

    await db.as(owner, 'select set_member_role($1, $2)', [guest, 'owner']);
    await db.as(owner, 'select leave_household()');
    expect(await memberCount()).toBe(1);
  });

  it('deletes all household data when the last member confirms leaving', async () => {
    await db.as(guest, 'select leave_household()');
    await db.as(
      owner,
      `with place as (select household_id, id from storage_locations limit 1)
       insert into products (household_id, location_id, name, category, unit)
       select household_id, id, 'אורז', 'מזון יבש', 'kg' from place`,
    );
    await db.as(
      owner,
      `insert into shopping_list_items (household_id, product_id, product_name)
       select household_id, id, name from products`,
    );
    await expect(db.as(owner, 'select leave_household()')).rejects.toMatchObject({ code: 'HS004' });

    await db.as(owner, 'select leave_household(true)');
    for (const table of ['households', 'storage_locations', 'products', 'shopping_list_items', 'activity_logs']) {
      expect(await db.admin(`select * from ${table}`), table).toEqual([]);
    }
  });
});
