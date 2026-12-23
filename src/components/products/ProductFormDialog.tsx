import { useState, type FormEvent } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { ComboField, SelectField, TextField } from '@/components/ui/Field';
import { isUnit, listCategories, units } from '@/domain/catalog';
import { parseProduct, type ProductDraft } from '@/domain/product';
import { normalizeName } from '@/domain/stock';
import { useAction } from '@/hooks/useAction';
import { useHousehold } from '@/hooks/useHousehold';
import type { Inventory, InventoryItem } from '@/hooks/useInventory';
import { createProduct, updateProduct, type ImageChange } from '@/services/product';
import { ImageField } from './ImageField';

interface ProductFormDialogProps {
  /** The product as it was when editing began, or undefined for a new one. */
  product?: InventoryItem;
  inventory: Inventory;
  onSaved: () => Promise<void>;
  onClose: () => void;
}

function toDraft(product: InventoryItem | undefined, inventory: Inventory): ProductDraft {
  if (!product) {
    return {
      name: '',
      category: '',
      quantity: '1',
      unit: 'unit',
      locationId: inventory.locations.length === 1 ? (inventory.locations[0]?.id ?? '') : '',
      minimumQuantity: '1',
    };
  }
  return {
    name: product.name,
    category: product.category,
    quantity: String(product.quantity),
    unit: product.unit,
    locationId: product.locationId,
    minimumQuantity: String(product.minimumQuantity),
  };
}

/** Render it only while open, so each opening starts from the given product. */
export function ProductFormDialog({ product, inventory, onSaved, onClose }: ProductFormDialogProps) {
  const { household } = useHousehold();
  const [draft, setDraft] = useState(() => toDraft(product, inventory));
  const [image, setImage] = useState<ImageChange>();
  const [showErrors, setShowErrors] = useState(false);
  const { run, isRunning, error } = useAction();

  const update = (change: Partial<ProductDraft>) => setDraft((current) => ({ ...current, ...change }));
  const parsed = parseProduct(draft);
  const errors = showErrors && !parsed.ok ? parsed.errors : {};
  const namesake = inventory.products.find(
    ({ id, name }) => id !== product?.id && normalizeName(name) === normalizeName(draft.name),
  );

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setShowErrors(true);
    if (!parsed.ok) return;
    const saved = await run(() =>
      product
        ? updateProduct(household.id, product, parsed.values, image)
        : createProduct(household.id, parsed.values, image),
    );
    if (!saved) {
      // Shows the other member's values behind the dialog after a conflict.
      await onSaved();
      return;
    }
    onClose();
    await onSaved();
  };

  return (
    <Dialog isOpen title={product ? 'עריכת מוצר' : 'הוספת מוצר'} onClose={onClose}>
      <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
        <TextField
          label="שם המוצר"
          error={errors.name}
          autoComplete="off"
          value={draft.name}
          onChange={(event) => update({ name: event.target.value })}
        />
        {namesake && (
          <Alert tone="warning">
            כבר יש מוצר בשם הזה (<bdi>{namesake.locationName}</bdi>). אפשר להמשיך אם זה מוצר נפרד.
          </Alert>
        )}
        <ComboField
          label="קטגוריה"
          hint="אפשר לבחור מהרשימה או להקליד קטגוריה חדשה."
          error={errors.category}
          options={listCategories(inventory.products.map(({ category }) => category))}
          autoComplete="off"
          value={draft.category}
          onChange={(event) => update({ category: event.target.value })}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="כמות"
            error={errors.quantity}
            inputMode="decimal"
            autoComplete="off"
            value={draft.quantity}
            onChange={(event) => update({ quantity: event.target.value })}
          />
          <SelectField
            label="יחידת מידה"
            value={draft.unit}
            onChange={({ target }) => {
              if (isUnit(target.value)) update({ unit: target.value });
            }}
          >
            {Object.entries(units).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </SelectField>
          <SelectField
            label="מיקום"
            hint={inventory.locations.length === 0 ? 'יש להוסיף מיקום במסך "הבית".' : undefined}
            error={errors.locationId}
            value={draft.locationId}
            onChange={(event) => update({ locationId: event.target.value })}
          >
            <option value="">בחירה…</option>
            {inventory.locations.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </SelectField>
          <TextField
            label="כמות מינימום"
            hint="בכמות הזאת או פחות נציע לקנות."
            error={errors.minimumQuantity}
            inputMode="decimal"
            autoComplete="off"
            value={draft.minimumQuantity}
            onChange={(event) => update({ minimumQuantity: event.target.value })}
          />
        </div>
        <ImageField
          currentUrl={product?.imageUrl}
          category={draft.category.trim()}
          value={image}
          onChange={setImage}
        />
        {error && <Alert tone="error">{error.message}</Alert>}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" isLoading={isRunning}>
            שמירה
          </Button>
          <Button variant="secondary" onClick={onClose}>
            ביטול
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
