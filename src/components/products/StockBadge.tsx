import { stockStatus, type Product } from '@/domain/stock';
import { cx } from '@/components/ui/cx';

export function StockBadge({ product }: { product: Pick<Product, 'quantity' | 'minimumQuantity'> }) {
  const status = stockStatus(product);
  if (status === 'ok') return null;
  return (
    <span
      className={cx(
        'inline-block shrink-0 rounded-[3px] px-2 py-0.5 text-sm font-medium whitespace-nowrap',
        status === 'out' ? 'bg-danger-soft text-danger' : 'bg-warn-soft text-warn',
      )}
    >
      {status === 'out' ? 'אזל' : 'מלאי נמוך'}
    </span>
  );
}
