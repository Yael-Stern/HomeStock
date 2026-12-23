export const units = {
  unit: 'יחידות',
  package: 'אריזות',
  kg: 'ק"ג',
  g: 'גרם',
  l: 'ליטר',
  ml: 'מ"ל',
} as const;

export type Unit = keyof typeof units;

export function isUnit(value: string): value is Unit {
  return Object.hasOwn(units, value);
}

const defaultCategories = [
  'אפייה',
  'בשר ודגים',
  'חד-פעמי',
  'חטיפים ומתוקים',
  'חלב וביצים',
  'טואלטיקה',
  'ירקות ופירות',
  'לחם ומאפים',
  'מזון יבש',
  'משקאות',
  'ניקיון',
  'קפואים',
  'שימורים',
  'תבלינים ורטבים',
];

/** The defaults together with the categories already in use, without repetition (INV-2). */
export function listCategories(used: string[]): string[] {
  return [...new Set([...defaultCategories, ...used])].toSorted((a, b) => a.localeCompare(b, 'he'));
}
