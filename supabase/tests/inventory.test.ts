import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestDatabase, type TestDatabase } from './database';

let db: TestDatabase;
let user: string;
let product: string;

const adjust = (as: string | null, delta: number) =>
  db.as(as, 'select adjust_product_quantity($1, $2)::float as quantity', [product, delta]);

beforeAll(async () => {
  db = await createTestDatabase();
});

beforeEach(async () => {
  await db.reset();
  user = await db.addUser('רות');
  await db.as(user, `select create_household('כהן')`);
  const rows = await db.as(
    user,
    `insert into products (household_id, location_id, name, category, unit, quantity)
     select household_id, id, 'אורז', 'מזון יבש', 'kg', 2 from storage_locations limit 1
     returning id`,
  );
  product = rows[0]?.id as string;
});

describe('adjust_product_quantity', () => {
  it('adds up consecutive changes and logs each one', async () => {
    await adjust(user, 1);
    expect(await adjust(user, -0.5)).toEqual([{ quantity: 2.5 }]);
    expect(await db.as(user, `select * from activity_logs where action = 'updated'`)).toHaveLength(2);
  });

  it('refuses to go below zero and keeps the quantity', async () => {
    await expect(adjust(user, -3)).rejects.toMatchObject({ code: '23514' });
    expect(await db.as(user, 'select quantity::float from products')).toEqual([{ quantity: 2 }]);
  });

  it('does not reach a product of another household', async () => {
    const outsider = await db.addUser('דוד');
    await db.as(outsider, `select create_household('לוי')`);
    await expect(adjust(outsider, 1)).rejects.toMatchObject({ code: 'P0002' });
    await expect(adjust(null, 1)).rejects.toMatchObject({ code: '42501' });
  });
});
