import { describe, expect, it } from 'vitest';
import { describeActivity, type Activity } from './activity';
import { listCategories } from './catalog';
import { parseProduct, parseQuantity, validateImage, type ProductDraft } from './product';
import { filterProducts, quantityStep, stockStatus, type Product } from './stock';

const product = (overrides: Partial<Product>): Product => ({
  id: 'p',
  name: 'אורז',
  category: 'מזון יבש',
  quantity: 5,
  unit: 'kg',
  locationId: 'pantry',
  minimumQuantity: 1,
  imagePath: null,
  createdAt: '',
  updatedAt: '',
  ...overrides,
});

describe('stockStatus', () => {
  it.each([
    [0, 0, 'out'],
    [0, 2, 'out'],
    [1, 2, 'low'],
    [2, 2, 'low'],
    [2.001, 2, 'ok'],
    [1, 0, 'ok'],
  ])('%d with a minimum of %d is %s', (quantity, minimumQuantity, expected) => {
    expect(stockStatus({ quantity, minimumQuantity })).toBe(expected);
  });
});

describe('quantityStep', () => {
  it('fits the unit and stops at zero', () => {
    expect(quantityStep({ quantity: 3, unit: 'unit' }, 1)).toBe(1);
    expect(quantityStep({ quantity: 500, unit: 'g' }, -1)).toBe(-100);
    expect(quantityStep({ quantity: 0.2, unit: 'kg' }, -1)).toBe(-0.2);
  });
});

describe('filterProducts', () => {
  const rice = product({ id: 'rice' });
  const milk = product({ id: 'milk', name: 'Milk 3%', category: 'חלב', locationId: 'fridge', quantity: 1 });
  const none = { search: '', category: '', locationId: '', onlyLow: false };
  const ids = (filter: Partial<typeof none>) =>
    filterProducts([rice, milk], { ...none, ...filter }).map(({ id }) => id);

  it('returns everything without a filter', () => expect(ids({})).toEqual(['rice', 'milk']));
  it('searches part of the name', () => {
    expect(ids({ search: ' MILK' })).toEqual(['milk']);
    expect(ids({ search: 'רז' })).toEqual(['rice']);
  });
  it('combines filters', () => {
    expect(ids({ onlyLow: true, locationId: 'fridge' })).toEqual(['milk']);
    expect(ids({ onlyLow: true, category: 'מזון יבש' })).toEqual([]);
  });
});

describe('product input', () => {
  it.each([
    ['0', 0],
    [' 1,5 ', 1.5],
    ['2.125', 2.125],
    ['', null],
    ['-1', null],
    ['1.2345', null],
    ['1e3', null],
  ])('parses the quantity "%s" as %s', (text, expected) => {
    expect(parseQuantity(text)).toBe(expected);
  });

  const draft: ProductDraft = {
    name: ' אורז ',
    category: 'מזון יבש',
    quantity: '2',
    unit: 'kg',
    locationId: 'pantry',
    minimumQuantity: '1',
  };

  it('trims and converts a valid product', () => {
    expect(parseProduct(draft)).toEqual({
      ok: true,
      values: { ...draft, name: 'אורז', quantity: 2, minimumQuantity: 1 },
    });
  });

  it('reports every invalid field', () => {
    const result = parseProduct({ ...draft, name: '', quantity: 'x', locationId: '' });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.entries(result.errors).filter(([, error]) => error).map(([key]) => key)).toEqual([
      'name',
      'quantity',
      'locationId',
    ]);
  });

  it('limits images by type and size', () => {
    expect(validateImage({ type: 'image/png', size: 5 * 1024 * 1024 })).toBeUndefined();
    expect(validateImage({ type: 'image/png', size: 5 * 1024 * 1024 + 1 })).toBeDefined();
    expect(validateImage({ type: 'image/svg+xml', size: 10 })).toBeDefined();
  });
});

it('adds used categories to the defaults once', () => {
  const result = listCategories(['אפייה', 'צעצועים']);
  expect(result).toContain('צעצועים');
  expect(result.filter((name) => name === 'אפייה')).toHaveLength(1);
});

it('describes only the fields that changed', () => {
  const activity: Activity = {
    id: 'a',
    action: 'updated',
    userId: null,
    oldValue: { name: 'אורז', quantity: 2, unit: 'g', location_id: 'x', image_url: 'h/1.png' },
    newValue: { name: 'אורז', quantity: 1, unit: 'kg', location_id: 'y', image_url: null },
    createdAt: '',
  };
  expect(describeActivity(activity, new Map([['y', 'מזווה']]))).toEqual([
    'כמות: 2 ← 1',
    'יחידת מידה: גרם ← ק"ג',
    'מיקום: מיקום שנמחק ← מזווה',
    'התמונה הוסרה',
  ]);
});
