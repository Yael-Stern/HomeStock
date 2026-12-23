import { UnderConstruction } from '@/components/ui/UnderConstruction';

const planned = [
  'הצעות למוצרים שעומדים להיגמר',
  'הוספת פריטים מהמלאי או בהקלדה',
  'רשימה אחת לכל בני הבית',
  'עדכון המלאי אחרי הקנייה',
];

export function ShoppingPage() {
  return (
    <div className="grid items-start gap-x-16 gap-y-10 lg:grid-cols-[1fr_26rem]">
      <div className="lg:pt-16">
        <h1 className="text-6xl leading-none font-medium sm:text-7xl lg:text-8xl">רשימת קניות</h1>
        <p className="mt-6 mb-8 max-w-md text-xl text-muted">
          הרשימה עדיין לא פעילה. כשתהיה מוכנה, היא תיכתב כמעט לבד, לפי מה שחסר על המדפים.
        </p>
        <UnderConstruction />
      </div>
      <section aria-labelledby="planned" className="rotate-1 drop-shadow-[0_18px_24px_rgb(66_43_29/0.18)]">
        <div className="bg-surface px-7 pt-9 pb-6">
          <h2 id="planned" className="border-b-2 border-brand pb-3 text-3xl font-medium">
            מה יהיה כאן
          </h2>
          <ul>
            {planned.map((item) => (
              <li key={item} className="border-b border-line py-4 font-display text-xl">
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div aria-hidden className="torn-edge" />
      </section>
    </div>
  );
}
