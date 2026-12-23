import {
  Apple,
  Beef,
  Candy,
  Cookie,
  Croissant,
  CupSoda,
  Leaf,
  Milk,
  Package,
  ShowerHead,
  Snowflake,
  Soup,
  SprayCan,
  Utensils,
  Wheat,
  type LucideIcon,
} from 'lucide-react';

export type VesselShape = 'jar' | 'bottle' | 'carton' | 'tin';

interface CategoryStyle {
  icon: LucideIcon;
  shape: VesselShape;
  /** The color of the contents. */
  color: string;
}

const grain = '#d9b66c';
const cocoa = '#a67c55';
const olive = '#a3a873';
const cream = '#e6cf9f';
const clay = '#c48c62';

const styles: Record<string, CategoryStyle> = {
  אפייה: { icon: Cookie, shape: 'jar', color: cream },
  'בשר ודגים': { icon: Beef, shape: 'carton', color: clay },
  'חד-פעמי': { icon: Utensils, shape: 'carton', color: cream },
  'חטיפים ומתוקים': { icon: Candy, shape: 'jar', color: cocoa },
  'חלב וביצים': { icon: Milk, shape: 'bottle', color: cream },
  טואלטיקה: { icon: ShowerHead, shape: 'bottle', color: olive },
  'ירקות ופירות': { icon: Apple, shape: 'carton', color: olive },
  'לחם ומאפים': { icon: Croissant, shape: 'carton', color: grain },
  'מזון יבש': { icon: Wheat, shape: 'jar', color: grain },
  משקאות: { icon: CupSoda, shape: 'bottle', color: clay },
  ניקיון: { icon: SprayCan, shape: 'bottle', color: olive },
  קפואים: { icon: Snowflake, shape: 'carton', color: cream },
  שימורים: { icon: Soup, shape: 'tin', color: clay },
  'תבלינים ורטבים': { icon: Leaf, shape: 'jar', color: olive },
};

/** Categories typed by users get a general jar. */
export function categoryStyle(category: string): CategoryStyle {
  return styles[category] ?? { icon: Package, shape: 'jar', color: cocoa };
}
