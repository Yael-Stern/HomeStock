import type { Unit } from './catalog';
import { normalizeName } from './stock';

/** A ready-made product that a household can add as is (INV-8). */
export interface StarterProduct {
  /** Also the id of its picture. */
  id: string;
  name: string;
  category: string;
  unit: Unit;
  /** The name of the default location where it usually belongs. */
  location: string;
  /** Only a starting point: the user sees it and can change it before adding. */
  quantity: number;
  minimumQuantity: number;
  isBasic: boolean;
}

type Row = [
  id: string,
  name: string,
  unit: Unit,
  location: string,
  quantity: number,
  minimum: number,
  basic?: 'basic',
];

const rows: Record<string, Row[]> = {
  'מזון יבש': [
    ['rice', 'אורז', 'kg', 'מזווה', 2, 1, 'basic'],
    ['pasta', 'פסטה', 'package', 'מזווה', 3, 1, 'basic'],
    ['couscous', 'קוסקוס', 'package', 'מזווה', 2, 1],
    ['lentils', 'עדשים', 'package', 'מזווה', 2, 1],
    ['chickpeas', 'גרגירי חומוס', 'package', 'מזווה', 2, 1],
    ['oats', 'שיבולת שועל', 'package', 'מזווה', 2, 1],
    ['cornflakes', 'קורנפלקס', 'package', 'מזווה', 2, 1],
  ],
  אפייה: [
    ['flour', 'קמח', 'kg', 'מזווה', 2, 1, 'basic'],
    ['sugar', 'סוכר', 'kg', 'מזווה', 2, 1, 'basic'],
    ['yeast', 'שמרים', 'package', 'מזווה', 3, 1],
    ['cocoa', 'קקאו', 'package', 'מזווה', 2, 1],
    ['baking-powder', 'אבקת אפייה', 'package', 'מזווה', 3, 1],
  ],
  'חלב וביצים': [
    ['milk', 'חלב', 'unit', 'מקרר', 3, 1, 'basic'],
    ['eggs', 'ביצים', 'unit', 'מקרר', 24, 12, 'basic'],
    ['cottage', 'קוטג׳', 'unit', 'מקרר', 2, 1],
    ['yellow-cheese', 'גבינה צהובה', 'package', 'מקרר', 2, 1],
    ['yogurt', 'יוגורט', 'unit', 'מקרר', 4, 2],
    ['butter', 'חמאה', 'unit', 'מקרר', 2, 1],
  ],
  'ירקות ופירות': [
    ['tomatoes', 'עגבניות', 'kg', 'מקרר', 2, 1, 'basic'],
    ['cucumbers', 'מלפפונים', 'kg', 'מקרר', 2, 1, 'basic'],
    ['carrots', 'גזר', 'kg', 'מקרר', 2, 1],
    ['potatoes', 'תפוחי אדמה', 'kg', 'מזווה', 3, 1, 'basic'],
    ['onions', 'בצל', 'kg', 'מזווה', 2, 1, 'basic'],
    ['apples', 'תפוחים', 'kg', 'מקרר', 2, 1],
    ['bananas', 'בננות', 'kg', 'מטבח', 2, 1],
  ],
  'לחם ומאפים': [
    ['bread', 'לחם', 'unit', 'מטבח', 2, 1, 'basic'],
    ['challah', 'חלות', 'unit', 'מקפיא', 4, 2],
  ],
  'בשר ודגים': [
    ['chicken', 'עוף', 'kg', 'מקפיא', 3, 1],
    ['fish', 'דגים', 'kg', 'מקפיא', 2, 1],
  ],
  שימורים: [
    ['tuna', 'טונה', 'unit', 'מזווה', 4, 2, 'basic'],
    ['corn', 'תירס', 'unit', 'מזווה', 3, 1],
    ['tomato-paste', 'רסק עגבניות', 'unit', 'מזווה', 4, 2],
    ['pickles', 'מלפפון חמוץ', 'unit', 'מזווה', 2, 1],
  ],
  'תבלינים ורטבים': [
    ['oil', 'שמן', 'l', 'מטבח', 2, 1, 'basic'],
    ['olive-oil', 'שמן זית', 'l', 'מטבח', 2, 1],
    ['salt', 'מלח', 'kg', 'מטבח', 2, 1, 'basic'],
    ['paprika', 'פפריקה', 'unit', 'מטבח', 2, 1],
    ['ketchup', 'קטשופ', 'unit', 'מקרר', 2, 1],
    ['tahini', 'טחינה', 'unit', 'מזווה', 2, 1],
    ['honey', 'דבש', 'unit', 'מזווה', 2, 1],
  ],
  משקאות: [
    ['grape-juice', 'מיץ ענבים', 'unit', 'מזווה', 3, 1],
    ['coffee', 'קפה', 'unit', 'מטבח', 2, 1],
    ['tea', 'תה', 'package', 'מטבח', 2, 1],
  ],
  קפואים: [['peas', 'אפונה קפואה', 'package', 'מקפיא', 2, 1]],
  ניקיון: [
    ['dish-soap', 'סבון כלים', 'unit', 'מטבח', 2, 1, 'basic'],
    ['laundry', 'אבקת כביסה', 'unit', 'מחסן', 2, 1],
    ['floor-cleaner', 'נוזל לרצפה', 'unit', 'מחסן', 2, 1],
    ['bags', 'שקיות אשפה', 'package', 'מחסן', 2, 1],
  ],
  טואלטיקה: [
    ['toilet-paper', 'נייר טואלט', 'package', 'מחסן', 2, 1, 'basic'],
    ['shampoo', 'שמפו', 'unit', 'מחסן', 2, 1],
    ['toothpaste', 'משחת שיניים', 'unit', 'מחסן', 2, 1],
  ],
  'חד-פעמי': [
    ['cups', 'כוסות חד-פעמיות', 'package', 'מחסן', 3, 1],
    ['plates', 'צלחות חד-פעמיות', 'package', 'מחסן', 3, 1],
  ],
  'שבת וחג': [['candles', 'נרות שבת', 'package', 'מטבח', 2, 1]],
};

export const starterProducts: StarterProduct[] = Object.entries(rows).flatMap(([category, items]) =>
  items.map(([id, name, unit, location, quantity, minimumQuantity, basic]) => ({
    id,
    name,
    category,
    unit,
    location,
    quantity,
    minimumQuantity,
    isBasic: basic === 'basic',
  })),
);

export const starterCategories = Object.keys(rows);

/** The household's location of that name, or its first one if it was renamed or removed. */
export function matchLocation<T extends { name: string }>(
  locations: T[],
  preferred: string,
): T | undefined {
  return (
    locations.find(({ name }) => normalizeName(name) === normalizeName(preferred)) ?? locations[0]
  );
}
