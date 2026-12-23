import { isUnit, units } from './catalog';

export interface Activity {
  id: string;
  action: 'created' | 'updated' | 'deleted';
  userId: string | null;
  /** Database rows as they were before and after the change. */
  oldValue: Record<string, unknown> | null;
  newValue: Record<string, unknown> | null;
  createdAt: string;
}

const labels: Record<string, string> = {
  name: 'שם',
  category: 'קטגוריה',
  quantity: 'כמות',
  unit: 'יחידת מידה',
  location_id: 'מיקום',
  minimum_quantity: 'כמות מינימום',
};

export function activityProductName({ oldValue, newValue }: Activity): string {
  const name = (newValue ?? oldValue)?.name;
  return typeof name === 'string' ? name : '';
}

/** One line for each changed field, such as "כמות: 2 ← 1". */
export function describeActivity(
  activity: Activity,
  locationNames: ReadonlyMap<string, string>,
): string[] {
  if (activity.action === 'created') return ['המוצר נוסף'];
  if (activity.action === 'deleted') return ['המוצר נמחק'];

  const { oldValue: before, newValue: after } = activity;
  if (!before || !after) return ['המוצר עודכן'];

  const format = (field: string, value: unknown): string => {
    const text = String(value);
    if (field === 'location_id') return locationNames.get(text) ?? 'מיקום שנמחק';
    return field === 'unit' && isUnit(text) ? units[text] : text;
  };
  const lines = Object.entries(labels)
    .filter(([field]) => before[field] !== after[field])
    .map(([field, label]) => `${label}: ${format(field, before[field])} ← ${format(field, after[field])}`);
  if (before.image_url !== after.image_url) {
    lines.push(after.image_url ? 'התמונה עודכנה' : 'התמונה הוסרה');
  }
  return lines;
}
