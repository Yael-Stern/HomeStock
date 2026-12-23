import { beforeAll, describe, expect, it } from 'vitest';
import { createTestDatabase, type TestDatabase } from './database';

const householdTables = [
  'household_members',
  'storage_locations',
  'products',
  'shopping_list_items',
  'activity_logs',
];

let db: TestDatabase;
let insider: string;
let outsider: string;
let household: string;
let otherHousehold: string;
let location: string;
let otherLocation: string;
let product: string;

const denied = { code: '42501' };
const one = async (user: string, sql: string, params?: unknown[]) =>
  (await db.as(user, sql, params))[0]?.id as string;
const addProduct = (user: string, target: string, place: string, name = 'אורז') =>
  one(
    user,
    `insert into products (household_id, location_id, name, category, unit, quantity)
     values ($1, $2, $3, 'מזון יבש', 'kg', 2) returning id`,
    [target, place, name],
  );

beforeAll(async () => {
  db = await createTestDatabase();
  insider = await db.addUser('רות');
  outsider = await db.addUser('דוד');
  household = await one(insider, `select create_household('כהן') as id`);
  otherHousehold = await one(outsider, `select create_household('לוי') as id`);
  location = await one(insider, 'select id from storage_locations limit 1');
  otherLocation = await one(outsider, 'select id from storage_locations limit 1');
  product = await addProduct(insider, household, location);
  await db.as(insider, 'select create_invitation()');
  await db.as(
    insider,
    'insert into shopping_list_items (household_id, product_id, product_name) values ($1, $2, $3)',
    [household, product, 'אורז'],
  );
  await db.admin('insert into assistant_usage (user_id) values ($1)', [insider]);
  await db.admin(`insert into storage.objects (bucket_id, name) values ('product-images', $1)`, [
    `${household}/a.png`,
  ]);
});

describe('another household', () => {
  it.each(householdTables)('cannot read %s', async (table) => {
    const count = `select count(*)::int as n from ${table} where household_id = $1`;
    expect((await db.as(insider, count, [household]))[0]?.n).toBeGreaterThan(0);
    expect((await db.as(outsider, count, [household]))[0]?.n).toBe(0);
  });

  it('cannot read the household, its invitations, usage or images', async () => {
    expect(await db.as(outsider, 'select id from households')).toEqual([{ id: otherHousehold }]);
    expect(await db.as(outsider, 'select id from household_invitations')).toEqual([]);
    expect(await db.as(outsider, 'select * from assistant_usage')).toEqual([]);
    expect(await db.as(insider, 'select name from storage.objects')).toHaveLength(1);
    expect(await db.as(outsider, 'select name from storage.objects')).toEqual([]);
  });

  it('cannot change or delete anything', async () => {
    for (const sql of [
      `update households set name = 'x' where id = $1 returning id`,
      `update storage_locations set name = 'x' where household_id = $1 returning id`,
      `update products set quantity = 0 where household_id = $1 returning id`,
      `update shopping_list_items set quantity = 9 where household_id = $1 returning id`,
      `delete from storage_locations where household_id = $1 returning id`,
      `delete from products where household_id = $1 returning id`,
      `delete from shopping_list_items where household_id = $1 returning id`,
      `delete from household_invitations where household_id = $1 returning id`,
      `delete from storage.objects where name like $1::text || '/%' returning id`,
    ]) {
      expect(await db.as(outsider, sql, [household]), sql).toEqual([]);
    }
  });

  it('cannot insert into it', async () => {
    await expect(addProduct(outsider, household, location)).rejects.toMatchObject(denied);
    for (const sql of [
      `insert into storage_locations (household_id, name) values ($1, 'x')`,
      `insert into shopping_list_items (household_id, product_name) values ($1, 'x')`,
      `insert into storage.objects (bucket_id, name) values ('product-images', $1::text || '/b.png')`,
    ]) {
      await expect(db.as(outsider, sql, [household]), sql).rejects.toMatchObject(denied);
    }
  });

  it('cannot be referenced from your own rows', async () => {
    await expect(addProduct(outsider, otherHousehold, location)).rejects.toMatchObject({
      code: '23503',
    });
    await expect(
      db.as(
        outsider,
        'insert into shopping_list_items (household_id, product_id, product_name) values ($1, $2, $3)',
        [otherHousehold, product, 'אורז'],
      ),
    ).rejects.toMatchObject({ code: '23503' });
  });

  it('cannot have its members managed', async () => {
    await expect(db.as(outsider, 'select remove_member($1)', [insider])).rejects.toMatchObject({
      code: 'P0002',
    });
    await expect(
      db.as(outsider, `select set_member_role($1, 'member')`, [insider]),
    ).rejects.toMatchObject({ code: 'P0002' });
  });
});

describe('column and table privileges', () => {
  it.each([
    `update products set household_id = gen_random_uuid()`,
    `update shopping_list_items set is_purchased = true`,
    `update household_members set role = 'owner'`,
    `insert into households (name) values ('x')`,
    `insert into household_members (household_id, user_id) values (gen_random_uuid(), gen_random_uuid())`,
    `insert into activity_logs (household_id, action) values (gen_random_uuid(), 'created')`,
    `update activity_logs set action = 'deleted'`,
    `delete from activity_logs`,
    `update assistant_usage set message_count = 0`,
    `select private.hash_invitation_code('x')`,
  ])('denies a member: %s', async (sql) => {
    await expect(db.as(insider, sql)).rejects.toMatchObject(denied);
  });

  it('denies anonymous visitors everything', async () => {
    const tables = await db.admin(`select tablename as t from pg_tables where schemaname = 'public'`);
    expect(tables).toHaveLength(8);
    for (const { t } of tables) {
      await expect(db.as(null, `select * from ${String(t)}`), String(t)).rejects.toMatchObject(denied);
    }
    const functions = await db.admin(
      `select p.oid::regprocedure::text as f from pg_proc p
       where pronamespace = 'public'::regnamespace and has_function_privilege('anon', p.oid, 'execute')`,
    );
    expect(functions).toEqual([]);
  });

  it('has row level security on every public table', async () => {
    expect(
      await db.admin(
        `select relname from pg_class
         where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity`,
      ),
    ).toEqual([]);
  });
});

describe('data rules', () => {
  it('rejects duplicate open items and duplicate locations', async () => {
    await expect(
      db.as(
        insider,
        'insert into shopping_list_items (household_id, product_id, product_name) values ($1, $2, $3)',
        [household, product, 'אחר'],
      ),
    ).rejects.toMatchObject({ code: '23505' });

    const manual = `insert into shopping_list_items (household_id, product_name) values ($1, $2)`;
    await db.as(insider, manual, [household, 'Milk']);
    await expect(db.as(insider, manual, [household, ' milk '])).rejects.toMatchObject({
      code: '23505',
    });

    const place = `insert into storage_locations (household_id, name) values ($1, 'מרפסת')`;
    await db.as(insider, place, [household]);
    await expect(db.as(insider, place, [household])).rejects.toMatchObject({ code: '23505' });
  });

  it('keeps a location that still holds products', async () => {
    await expect(
      db.as(insider, 'delete from storage_locations where id = $1', [location]),
    ).rejects.toMatchObject({ code: '23503' });
    expect(await db.as(outsider, 'delete from storage_locations where id = $1 returning id', [otherLocation])).toHaveLength(1);
  });

  it('logs changes with the user, and keeps purchases when a product is deleted', async () => {
    const id = await addProduct(insider, household, location, 'סוכר');
    await db.admin(
      `insert into shopping_list_items (household_id, product_id, product_name, is_purchased, purchased_at)
       values ($1, $2, 'סוכר', true, now()), ($1, $2, 'סוכר', false, null)`,
      [household, id],
    );
    await db.as(insider, 'update products set quantity = 1 where id = $1', [id]);
    await db.as(insider, 'update products set quantity = 1 where id = $1', [id]);
    await db.as(insider, 'delete from products where id = $1', [id]);

    expect(
      await db.as(
        insider,
        `select action, user_id, product_id, (old_value ->> 'quantity')::float as before,
                (new_value ->> 'quantity')::float as after
         from activity_logs where coalesce(new_value, old_value) ->> 'name' = 'סוכר'
         order by created_at`,
      ),
    ).toEqual([
      { action: 'created', user_id: insider, product_id: null, before: null, after: 2 },
      { action: 'updated', user_id: insider, product_id: null, before: 2, after: 1 },
      { action: 'deleted', user_id: insider, product_id: null, before: 1, after: null },
    ]);
    expect(
      await db.as(insider, `select is_purchased, product_id from shopping_list_items where product_name = 'סוכר'`),
    ).toEqual([{ is_purchased: true, product_id: null }]);
  });
});
