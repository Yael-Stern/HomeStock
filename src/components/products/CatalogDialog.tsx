import { Check } from 'lucide-react';
import { useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { cx } from '@/components/ui/cx';
import { Dialog } from '@/components/ui/Dialog';
import { units } from '@/domain/catalog';
import { parseQuantity } from '@/domain/product';
import {
  matchLocation,
  starterCategories,
  starterProducts,
  type StarterProduct,
} from '@/domain/starterCatalog';
import { normalizeName } from '@/domain/stock';
import { useHousehold } from '@/hooks/useHousehold';
import type { Inventory } from '@/hooks/useInventory';
import { createProduct } from '@/services/product';
import { pictureById, pictureToFile } from './pictures';

interface CatalogDialogProps {
  inventory: Inventory;
  onSaved: () => Promise<void>;
  onClose: () => void;
}

const BATCH_SIZE = 4;

/** Adds several ready-made products at once (INV-8). Render it only while open. */
export function CatalogDialog({ inventory, onSaved, onClose }: CatalogDialogProps) {
  const { household } = useHousehold();
  /** Quantities as typed, by the id of each chosen product. */
  const [chosen, setChosen] = useState<ReadonlyMap<string, string>>(new Map());
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string>();

  const existing = new Set(inventory.products.map(({ name }) => normalizeName(name)));
  const isExisting = ({ name }: StarterProduct) => existing.has(normalizeName(name));

  const choose = (products: StarterProduct[]) =>
    setChosen((current) => {
      const next = new Map(current);
      for (const { id, quantity } of products) if (!next.has(id)) next.set(id, String(quantity));
      return next;
    });
  const remove = (ids: string[]) =>
    setChosen((current) => new Map([...current].filter(([id]) => !ids.includes(id))));

  const add = async (product: StarterProduct, quantity: number) => {
    const location = matchLocation(inventory.locations, product.location);
    const picture = pictureById.get(product.id);
    if (!location) return;
    await createProduct(
      household.id,
      { ...product, quantity, locationId: location.id },
      picture ? await pictureToFile(picture) : undefined,
    );
  };

  const save = async () => {
    const items = starterProducts.flatMap((product) => {
      const text = chosen.get(product.id);
      return text === undefined ? [] : [{ product, quantity: parseQuantity(text) }];
    });
    const invalid = items.find(({ quantity }) => quantity === null);
    if (invalid) {
      setMessage(`הכמות של ${invalid.product.name} אינה תקינה. יש להזין מספר, 0 ומעלה.`);
      return;
    }

    setIsSaving(true);
    setMessage(undefined);
    const added: string[] = [];
    for (let start = 0; start < items.length; start += BATCH_SIZE) {
      const batch = items.slice(start, start + BATCH_SIZE);
      const results = await Promise.allSettled(
        batch.map(({ product, quantity }) => add(product, quantity ?? 0)),
      );
      results.forEach((result, index) => {
        const id = batch[index]?.product.id;
        if (result.status === 'fulfilled' && id) added.push(id);
      });
    }
    await onSaved();
    setIsSaving(false);
    if (added.length === items.length) {
      onClose();
      return;
    }
    // Only what failed stays chosen, so trying again does not add anything twice.
    remove(added);
    setMessage(`נוספו ${added.length} מתוך ${items.length} מוצרים. אפשר לנסות שוב את מה שנשאר מסומן.`);
  };

  return (
    <Dialog isOpen isWide title="קטלוג מוצרים" onClose={onClose}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-md text-muted">
            מסמנים מה יש בבית ומעדכנים את הכמות. אחר כך אפשר לשנות כל פרט.
          </p>
          <Button
            variant="secondary"
            disabled={isSaving}
            onClick={() => choose(starterProducts.filter((p) => p.isBasic && !isExisting(p)))}
          >
            סימון מוצרי הבסיס
          </Button>
        </div>
        {inventory.locations.length === 0 && (
          <Alert tone="warning">כדי להוסיף מוצרים צריך קודם מיקום אחד לפחות, במסך "הבית".</Alert>
        )}
        {starterCategories.map((category) => (
          <fieldset key={category} disabled={isSaving}>
            <legend className="mb-3 font-display text-2xl font-medium">{category}</legend>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-4 lg:grid-cols-5">
              {starterProducts
                .filter((product) => product.category === category)
                .map((product) => {
                  const quantity = chosen.get(product.id);
                  const isChosen = quantity !== undefined;
                  const inStock = isExisting(product);
                  return (
                    <li key={product.id}>
                      <label
                        className={cx(
                          'relative flex flex-col gap-2',
                          inStock ? 'opacity-50' : 'cursor-pointer',
                        )}
                      >
                        <input
                          type="checkbox"
                          className="peer sr-only"
                          checked={isChosen}
                          disabled={inStock}
                          onChange={() => (isChosen ? remove([product.id]) : choose([product]))}
                        />
                        <img
                          src={pictureById.get(product.id)?.url}
                          alt=""
                          loading="lazy"
                          className="aspect-[100/110] w-full rounded-t-full object-cover ring-brand ring-offset-2 ring-offset-surface peer-checked:ring-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-brand"
                        />
                        {isChosen && (
                          <span className="absolute start-1 top-1 grid size-7 place-items-center rounded-full bg-brand text-surface">
                            <Check aria-hidden size={16} />
                          </span>
                        )}
                        <span className="leading-tight font-medium">
                          {product.name}
                          {inStock && <span className="block text-sm font-normal">כבר במלאי</span>}
                        </span>
                      </label>
                      {isChosen && (
                        <span className="mt-1 flex items-center gap-2 text-sm text-muted">
                          <input
                            aria-label={`כמות: ${product.name}`}
                            inputMode="decimal"
                            autoComplete="off"
                            value={quantity}
                            onChange={({ target }) => {
                              setMessage(undefined);
                              setChosen((current) => new Map(current).set(product.id, target.value));
                            }}
                            className="min-h-11 w-14 border-b border-control bg-transparent text-center text-lg text-ink"
                          />
                          {units[product.unit]}
                        </span>
                      )}
                    </li>
                  );
                })}
            </ul>
          </fieldset>
        ))}
        <div className="sticky -bottom-5 -mx-5 -mb-5 flex flex-col gap-3 border-t border-brand bg-surface px-5 py-4 sm:-bottom-8 sm:-mx-8 sm:-mb-8 sm:px-8">
          {message && <Alert tone="error">{message}</Alert>}
          <div className="flex flex-wrap items-center gap-3">
            <Button
              isLoading={isSaving}
              disabled={chosen.size === 0 || inventory.locations.length === 0}
              onClick={() => void save()}
            >
              {chosen.size === 1 ? 'הוספת מוצר אחד' : `הוספת ${chosen.size} מוצרים`}
            </Button>
            <Button variant="ghost" disabled={isSaving} onClick={onClose}>
              ביטול
            </Button>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
