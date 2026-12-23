import { stockStatus, type Product } from './stock';

/** How full a container looks, from 0 to 1. Half full is exactly the minimum quantity. */
export function stockLevel({
  quantity,
  minimumQuantity,
}: Pick<Product, 'quantity' | 'minimumQuantity'>): number {
  if (quantity <= 0) return 0;
  return minimumQuantity > 0 ? Math.min(quantity / (minimumQuantity * 2), 1) : 1;
}

export interface Overview {
  headline: string;
  detail: string | undefined;
}

const outPhrase = (count: number) => (count === 1 ? 'מוצר אחד אזל' : `${count} מוצרים אזלו`);
const lowPhrase = (count: number) =>
  count === 1 ? 'מוצר אחד עומד להיגמר' : `${count} מוצרים עומדים להיגמר`;

/** The state of the household in one sentence. */
export function describeHousehold(
  products: Array<Pick<Product, 'quantity' | 'minimumQuantity'>>,
): Overview {
  const count = (status: string) => products.filter((p) => stockStatus(p) === status).length;
  const out = count('out');
  const low = count('low');
  if (out === 0 && low === 0) {
    return { headline: 'הכול במקום', detail: 'אין מוצר שאזל או שעומד להיגמר.' };
  }
  if (out === 0) return { headline: lowPhrase(low), detail: undefined };
  return { headline: outPhrase(out), detail: low > 0 ? `ועוד ${lowPhrase(low)}.` : undefined };
}
