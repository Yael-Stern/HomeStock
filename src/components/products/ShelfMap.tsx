import { Link } from 'react-router';
import { cx } from '@/components/ui/cx';
import { formatQuantity, stockStatus, type StockStatus } from '@/domain/stock';
import type { Inventory } from '@/hooks/useInventory';

/** Told apart by fill as well as color: full, half full, empty. */
const marks: Record<StockStatus, string> = {
  ok: 'border-brand bg-brand',
  low: 'border-brass bg-linear-to-t from-brass from-50% to-transparent to-50%',
  out: 'border-danger',
};
const labels: Record<StockStatus, string> = { ok: 'יש מספיק', low: 'מלאי נמוך', out: 'אזל' };
const order: StockStatus[] = ['out', 'low', 'ok'];

function Mark({ status, title }: { status: StockStatus; title?: string }) {
  return (
    <span
      title={title}
      className={cx('inline-block h-9 w-4 rounded-t-full border-2', marks[status])}
    />
  );
}

/** A unit chart: one mark for each product, in rows by location. */
export function ShelfMap({ products, locations }: Inventory) {
  return (
    <div>
      <ul className="mb-6 flex flex-wrap gap-x-7 gap-y-2" aria-label="מקרא">
        {order.toReversed().map((status) => (
          <li key={status} className="flex items-center gap-2.5 text-sm text-muted">
            <Mark status={status} />
            {labels[status]}
          </li>
        ))}
      </ul>
      <ul>
        {locations.map(({ id, name }) => {
          const items = products
            .filter(({ locationId }) => locationId === id)
            .map((product) => ({ product, status: stockStatus(product) }))
            .toSorted((a, b) => order.indexOf(a.status) - order.indexOf(b.status));
          const attention = items.filter(({ status }) => status !== 'ok').length;
          return (
            <li key={id}>
              <Link
                to={`/inventory?location=${id}`}
                className="grid grid-cols-[1fr_auto] items-end gap-x-6 gap-y-2 border-b-4 border-[#6b4831] pt-5 transition-colors hover:bg-brand-soft sm:grid-cols-[9rem_1fr_auto]"
              >
                <bdi className="pb-2 font-display text-2xl leading-none break-words">{name}</bdi>
                <span
                  aria-hidden
                  className="order-last col-span-2 flex flex-wrap items-end gap-1 empty:hidden sm:order-none sm:col-span-1 sm:min-h-9 sm:empty:flex"
                >
                  {items.map(({ product, status }) => (
                    <Mark
                      key={product.id}
                      status={status}
                      title={`${product.name}: ${formatQuantity(product.quantity, product.unit)}, ${labels[status]}`}
                    />
                  ))}
                </span>
                <span className="pb-2 text-sm text-muted">
                  {items.length === 0 && 'ריק'}
                  {items.length === 1 && 'מוצר אחד'}
                  {items.length > 1 && `${items.length} מוצרים`}
                  {attention > 0 && `, ${attention} לטיפול`}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
