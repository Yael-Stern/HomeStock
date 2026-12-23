import { units, type Unit } from './catalog';

export interface Product {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: Unit;
  locationId: string;
  minimumQuantity: number;
  /** Path in the private bucket, not a URL. */
  imagePath: string | null;
  createdAt: string;
  updatedAt: string;
}

export type StockStatus = 'out' | 'low' | 'ok';

/** Low stock is "at the minimum or below it", everywhere in the app. */
export function stockStatus({
  quantity,
  minimumQuantity,
}: Pick<Product, 'quantity' | 'minimumQuantity'>): StockStatus {
  if (quantity <= 0) return 'out';
  return quantity <= minimumQuantity ? 'low' : 'ok';
}

/** Quantities have up to 3 decimals; this removes floating point noise. */
export function roundQuantity(value: number): number {
  return Math.round(value * 1000) / 1000;
}

const quantityFormat = new Intl.NumberFormat('he-IL', { maximumFractionDigits: 3 });

export function formatNumber(value: number): string {
  return quantityFormat.format(value);
}

export function formatQuantity(quantity: number, unit: Unit): string {
  return `${formatNumber(quantity)} ${units[unit]}`;
}

const steps: Record<Unit, number> = { unit: 1, package: 1, kg: 0.5, g: 100, l: 0.5, ml: 100 };

/** The change made by one press of + or −. Never takes the quantity below zero. */
export function quantityStep(
  { quantity, unit }: Pick<Product, 'quantity' | 'unit'>,
  direction: 1 | -1,
): number {
  return direction === 1 ? steps[unit] : -Math.min(steps[unit], quantity);
}

export function normalizeName(name: string): string {
  return name.trim().toLowerCase();
}

export interface ProductFilter {
  search: string;
  category: string;
  locationId: string;
  onlyLow: boolean;
}

/** Empty fields do not restrict the result. */
export function filterProducts<T extends Product>(products: T[], filter: ProductFilter): T[] {
  const search = normalizeName(filter.search);
  return products.filter(
    (product) =>
      normalizeName(product.name).includes(search) &&
      (!filter.category || product.category === filter.category) &&
      (!filter.locationId || product.locationId === filter.locationId) &&
      (!filter.onlyLow || stockStatus(product) !== 'ok'),
  );
}
