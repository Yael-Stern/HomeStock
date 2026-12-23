import { UnderConstruction } from '@/components/ui/UnderConstruction';

const examples = ['איפה נמצא האורז?', 'מה עומד להיגמר?', 'מה אפשר לבשל ממה שיש?'];

export function AssistantPage() {
  return (
    <div className="-mx-5 -mt-9 bg-olive-soft px-5 py-12 sm:-mx-8 sm:px-8 lg:-mx-12 lg:-mt-14 lg:px-12 lg:py-20">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h1 className="text-6xl leading-none font-medium sm:text-7xl lg:text-8xl">עוזר הבית</h1>
        <UnderConstruction />
      </div>
      <p className="mt-6 max-w-xl text-xl">
        העוזר עדיין לא פעיל. הוא יענה לפי מה שבאמת נמצא בבית, ולא ישנה דבר בלי אישור.
      </p>
      <h2 className="mt-14 text-xl text-olive lg:mt-20">שאלות שאפשר יהיה לשאול</h2>
      <ul className="mt-3">
        {examples.map((example) => (
          <li
            key={example}
            className="border-t border-olive/40 py-5 font-display text-3xl leading-tight odd:lg:ps-0 even:lg:ps-40 sm:text-5xl"
          >
            {example}
          </li>
        ))}
      </ul>
    </div>
  );
}
