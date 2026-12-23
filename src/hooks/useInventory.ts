import { useCallback, useMemo, useRef, useState } from 'react';
import { roundQuantity, type Product } from '@/domain/stock';
import { toAppError, type AppError } from '@/lib/errors';
import { getImageUrls } from '@/services/image';
import { listLocations, type StorageLocation } from '@/services/location';
import { adjustQuantity, listProducts } from '@/services/product';
import { useHousehold } from './useHousehold';
import { useLiveReload } from './useLiveReload';
import { useLoad, type LoadState } from './useLoad';

export interface InventoryItem extends Product {
  locationName: string;
  imageUrl: string | undefined;
}

export interface Inventory {
  products: InventoryItem[];
  locations: StorageLocation[];
}

/** A quantity being changed: the last value the server confirmed, and what is still unsaved. */
interface PendingQuantity {
  confirmed?: number;
  unsaved: number;
}

async function loadInventory(householdId: string): Promise<Inventory> {
  const [products, locations] = await Promise.all([
    listProducts(householdId),
    listLocations(householdId),
  ]);
  const urls = await getImageUrls(products.flatMap(({ imagePath }) => imagePath ?? []));
  const names = new Map(locations.map(({ id, name }) => [id, name]));
  return {
    locations,
    products: products.map((product) => ({
      ...product,
      locationName: names.get(product.locationId) ?? '',
      imageUrl: product.imagePath ? urls.get(product.imagePath) : undefined,
    })),
  };
}

/** The household's products, with optimistic quantity changes on top of the server's values. */
export function useInventory() {
  const { household } = useHousehold();
  const load = useCallback(() => loadInventory(household.id), [household.id]);
  const { state: loaded, reload } = useLoad(load);

  const [pending, setPending] = useState<ReadonlyMap<string, PendingQuantity>>(new Map());
  const [adjustError, setAdjustError] = useState<AppError>();
  const running = useRef(0);

  // Every save ends with a reload anyway, so events that arrive before that add nothing.
  const reloadWhenIdle = useCallback(async () => {
    if (running.current === 0) await reload();
  }, [reload]);
  useLiveReload('products', reloadWhenIdle);
  useLiveReload('storage_locations', reloadWhenIdle);

  const adjust = useCallback(
    async (productId: string, delta: number) => {
      const track = (change: number, confirmed?: number) =>
        setPending((current) => {
          const entry = current.get(productId) ?? { unsaved: 0 };
          return new Map(current).set(productId, {
            confirmed: confirmed ?? entry.confirmed,
            unsaved: entry.unsaved + change,
          });
        });
      running.current++;
      setAdjustError(undefined);
      track(delta);
      try {
        track(-delta, await adjustQuantity(productId, delta));
      } catch (error) {
        track(-delta);
        setAdjustError(toAppError(error));
      }
      running.current--;
      if (running.current > 0) return;
      await reload();
      // Unless another press started meanwhile, the loaded data now includes every change.
      if (running.current === 0) setPending(new Map());
    },
    [reload],
  );

  const state = useMemo<LoadState<Inventory>>(() => {
    if (loaded.status !== 'ready' || pending.size === 0) return loaded;
    const products = loaded.data.products.map((product) => {
      const entry = pending.get(product.id);
      if (!entry) return product;
      const quantity = roundQuantity((entry.confirmed ?? product.quantity) + entry.unsaved);
      return { ...product, quantity: Math.max(quantity, 0) };
    });
    return { status: 'ready', data: { ...loaded.data, products } };
  }, [loaded, pending]);

  return { state, reload, adjust, adjustError };
}
