import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { ProductFigure } from '@/components/products/ProductFigure';
import { ShelfMap } from '@/components/products/ShelfMap';
import { StockBadge } from '@/components/products/StockBadge';
import { buttonClass } from '@/components/ui/buttonClass';
import { PantryScene } from '@/components/ui/PantryScene';
import { Section } from '@/components/ui/Section';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { TextLink } from '@/components/ui/TextLink';
import { describeHousehold } from '@/domain/overview';
import { formatQuantity, stockStatus } from '@/domain/stock';
import { useInventory } from '@/hooks/useInventory';

const today = new Intl.DateTimeFormat('he-IL', { weekday: 'long', day: 'numeric', month: 'long' });
const added = new Intl.DateTimeFormat('he-IL', { day: 'numeric', month: 'long' });

export function DashboardPage() {
  const { state, reload } = useInventory();
  const [now] = useState(() => new Date());

  if (state.status === 'loading') return <LoadingState />;
  if (state.status === 'error') {
    return <ErrorState message={state.error.message} onRetry={() => void reload()} />;
  }

  const { products, locations } = state.data;
  const isEmpty = products.length === 0;
  const { headline, detail } = isEmpty
    ? {
        headline: 'המדפים מחכים למוצר הראשון',
        detail: 'אחרי שיהיו מוצרים במלאי, כאן יופיע מה יש, מה חסר ואיפה.',
      }
    : describeHousehold(products);
  const attention = products
    .filter((product) => stockStatus(product) !== 'ok')
    // Out of stock first (DASH-2).
    .toSorted((a, b) => Number(stockStatus(b) === 'out') - Number(stockStatus(a) === 'out'));
  const recent = products.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);

  return (
    <div className="flex flex-col gap-16 lg:gap-24">
      <header className="grid items-end gap-x-12 gap-y-8 lg:grid-cols-[1.5fr_1fr]">
        <div className="lg:pb-12">
          <p className="text-lg text-muted">{today.format(now)}</p>
          <h1 className="mt-5 text-6xl leading-[0.98] font-medium sm:text-7xl lg:text-8xl">{headline}</h1>
          {detail && <p className="mt-6 max-w-lg text-xl text-muted">{detail}</p>}
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link to="/inventory?add=1" className={buttonClass()}>
              <Plus aria-hidden size={18} />
              הוספת מוצר
            </Link>
            <TextLink to="/inventory?catalog=1">קטלוג מוצרים מוכנים</TextLink>
            {attention.length > 0 && <TextLink to="/inventory?low=1">כל המוצרים במלאי נמוך</TextLink>}
            <TextLink to="/shopping">רשימת הקניות</TextLink>
          </div>
        </div>
        <PantryScene className="mx-auto w-full max-w-64 sm:max-w-80 lg:max-w-none" />
      </header>

      {attention.length > 0 && (
        <section aria-labelledby="attention" className="-mx-5 bg-sand px-5 pt-10 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
          <h2 id="attention" className="text-4xl font-medium lg:text-5xl">
            דורש טיפול
          </h2>
          <ul className="mt-6 flex overflow-x-auto pb-8">
            {attention.slice(0, 8).map((product) => (
              <li key={product.id} className="flex w-36 shrink-0 flex-col sm:w-44">
                <div className="flex h-32 items-end justify-center">
                  <ProductFigure product={product} className="w-24" />
                </div>
                <div aria-hidden className="shelf-board" />
                <div className="px-3 pt-4">
                  <Link
                    to={`/inventory/${product.id}`}
                    className="font-display text-xl leading-tight font-medium break-words decoration-brass underline-offset-4 hover:underline"
                  >
                    <bdi>{product.name}</bdi>
                  </Link>
                  <p className="mt-1 mb-2 text-sm text-muted">
                    {formatQuantity(product.quantity, product.unit)}
                  </p>
                  <StockBadge product={product} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!isEmpty && (
        <Section title="על המדפים" description="כל סימן הוא מוצר אחד.">
          <ShelfMap products={products} locations={locations} />
        </Section>
      )}

      {!isEmpty && (
        <Section title="נוספו לאחרונה">
          <ol>
            {recent.map((product) => (
              <li
                key={product.id}
                className="flex items-baseline justify-between gap-6 border-b border-line py-3 first:pt-0"
              >
                <Link
                  to={`/inventory/${product.id}`}
                  className="min-w-0 font-display text-2xl break-words decoration-brass underline-offset-4 hover:underline"
                >
                  <bdi>{product.name}</bdi>
                </Link>
                <span className="shrink-0 text-muted">{added.format(new Date(product.createdAt))}</span>
              </li>
            ))}
          </ol>
        </Section>
      )}
    </div>
  );
}
