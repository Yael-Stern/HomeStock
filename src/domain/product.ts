import type { Unit } from './catalog';
import { requiredText } from './validation';

/** What the form holds: raw text, exactly as typed. */
export interface ProductDraft {
  name: string;
  category: string;
  quantity: string;
  unit: Unit;
  locationId: string;
  minimumQuantity: string;
}

export interface ProductValues {
  name: string;
  category: string;
  quantity: number;
  unit: Unit;
  locationId: string;
  minimumQuantity: number;
}

export type ProductErrors = Partial<Record<keyof ProductDraft, string>>;

/** Returns null unless the text is a number of 0 or more with up to 3 decimals. */
export function parseQuantity(text: string): number | null {
  const value = text.trim().replace(',', '.');
  return /^\d{1,9}(\.\d{1,3})?$/.test(value) ? Number(value) : null;
}

const validateName = requiredText('שם מוצר', 120);
const validateCategory = requiredText('קטגוריה', 60);
const quantityError = 'יש להזין מספר, 0 ומעלה, עד 3 ספרות אחרי הנקודה.';

export function parseProduct(
  draft: ProductDraft,
): { ok: true; values: ProductValues } | { ok: false; errors: ProductErrors } {
  const quantity = parseQuantity(draft.quantity);
  const minimumQuantity = parseQuantity(draft.minimumQuantity);
  const nameError = validateName(draft.name);
  const categoryError = validateCategory(draft.category);

  if (
    quantity === null ||
    minimumQuantity === null ||
    nameError ||
    categoryError ||
    !draft.locationId
  ) {
    return {
      ok: false,
      errors: {
        name: nameError,
        category: categoryError,
        quantity: quantity === null ? quantityError : undefined,
        minimumQuantity: minimumQuantity === null ? quantityError : undefined,
        locationId: draft.locationId ? undefined : 'יש לבחור מיקום.',
      },
    };
  }
  return {
    ok: true,
    values: {
      name: draft.name.trim(),
      category: draft.category.trim(),
      quantity,
      unit: draft.unit,
      locationId: draft.locationId,
      minimumQuantity,
    },
  };
}

/** Extension by type; the bucket enforces the same list and size. */
export const imageExtensions: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export function validateImage({ type, size }: { type: string; size: number }): string | undefined {
  if (!Object.hasOwn(imageExtensions, type)) return 'אפשר להעלות תמונה מסוג JPEG, PNG או WebP.';
  return size > 5 * 1024 * 1024 ? 'התמונה גדולה מדי. הגודל המרבי הוא 5MB.' : undefined;
}
