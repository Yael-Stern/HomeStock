import { describe, expect, it } from 'vitest';
import { pictureById } from '@/components/products/pictures';
import { parseProduct } from './product';
import { matchLocation, starterProducts } from './starterCatalog';
import { stockStatus } from './stock';

describe('starter catalog', () => {
  it('has unique ids and names', () => {
    expect(new Set(starterProducts.map(({ id }) => id)).size).toBe(starterProducts.length);
    expect(new Set(starterProducts.map(({ name }) => name)).size).toBe(starterProducts.length);
  });

  it.each(starterProducts)('$name is valid, in stock and has a picture', (product) => {
    const parsed = parseProduct({
      ...product,
      quantity: String(product.quantity),
      minimumQuantity: String(product.minimumQuantity),
      locationId: 'x',
    });
    expect(parsed.ok).toBe(true);
    expect(stockStatus(product)).toBe('ok');
    expect(pictureById.has(product.id)).toBe(true);
  });

  it('falls back to the first location', () => {
    const locations = [{ name: 'ארון' }, { name: ' מקרר ' }];
    expect(matchLocation(locations, 'מקרר')).toBe(locations[1]);
    expect(matchLocation(locations, 'מחסן')).toBe(locations[0]);
    expect(matchLocation([], 'מחסן')).toBeUndefined();
  });
});
