import { describe, expect, it } from 'vitest';
import { describeHousehold, stockLevel } from './overview';

const product = (quantity: number, minimumQuantity: number) => ({ quantity, minimumQuantity });

describe('stockLevel', () => {
  it.each([
    [0, 2, 0],
    [1, 2, 0.25],
    [2, 2, 0.5],
    [9, 2, 1],
    [0, 0, 0],
    [1, 0, 1],
  ])('%d with a minimum of %d fills %d', (quantity, minimum, expected) => {
    expect(stockLevel(product(quantity, minimum))).toBe(expected);
  });
});

describe('describeHousehold', () => {
  const ok = product(5, 1);
  const low = product(1, 1);
  const out = product(0, 1);

  it('puts what ran out before what is running low', () => {
    expect(describeHousehold([ok]).headline).toBe('הכול במקום');
    expect(describeHousehold([ok, low])).toEqual({
      headline: 'מוצר אחד עומד להיגמר',
      detail: undefined,
    });
    expect(describeHousehold([out, out, low])).toEqual({
      headline: '2 מוצרים אזלו',
      detail: 'ועוד מוצר אחד עומד להיגמר.',
    });
  });
});
