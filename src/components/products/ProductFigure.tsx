import { cx } from '@/components/ui/cx';
import { stockLevel } from '@/domain/overview';
import type { InventoryItem } from '@/hooks/useInventory';
import { Vessel } from './Vessel';

/**
 * The product as it stands on a shelf: its photo beside a narrow gauge, or a container that is
 * itself the gauge. Decorative, since the name, quantity and state appear as text.
 */
export function ProductFigure({ product, className }: { product: InventoryItem; className: string }) {
  const level = stockLevel(product);
  if (!product.imageUrl) {
    return (
      <Vessel
        category={product.category}
        level={level}
        showMinimum={product.minimumQuantity > 0}
        className={className}
      />
    );
  }
  return (
    <span aria-hidden className={cx('flex aspect-[100/110] shrink-0 items-end gap-1.5', className)}>
      <img
        src={product.imageUrl}
        alt=""
        loading="lazy"
        className="h-full min-w-0 flex-1 rounded-t-full object-cover"
      />
      <span className="relative flex h-3/5 w-2.5 items-end overflow-hidden rounded-t-full border border-brand/60 bg-surface">
        <span
          className="w-full bg-olive transition-[height] duration-500 ease-out"
          style={{ height: `${level * 100}%` }}
        />
        {/* The minimum quantity, as on the drawn containers */}
        {product.minimumQuantity > 0 && (
          <span className="absolute inset-x-0 top-1/2 border-t border-brand" />
        )}
      </span>
    </span>
  );
}
