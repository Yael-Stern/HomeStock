import { Link } from 'react-router';
import type { InventoryItem } from '@/hooks/useInventory';
import { ProductFigure } from './ProductFigure';
import { QuantityStepper } from './QuantityStepper';
import { StockBadge } from './StockBadge';

interface ShelfProductProps {
  product: InventoryItem;
  onAdjust: (productId: string, delta: number) => Promise<void>;
}

/** One place on a shelf. Neighbours touch, so their boards join into one continuous shelf. */
export function ShelfProduct({ product, onAdjust }: ShelfProductProps) {
  return (
    <li className="group flex flex-col">
      <div className="flex h-36 items-end justify-center sm:h-40">
        <ProductFigure
          product={product}
          className="w-24 origin-bottom transition-transform duration-300 group-hover:scale-105 sm:w-28"
        />
      </div>
      <div aria-hidden className="shelf-board" />
      <div className="flex flex-1 flex-col justify-between gap-3 px-2 pt-4 pb-8 sm:px-4">
        <div>
          <Link
            to={`/inventory/${product.id}`}
            className="font-display text-xl leading-tight font-medium break-words decoration-brass underline-offset-4 hover:underline"
          >
            <bdi>{product.name}</bdi>
          </Link>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
            <bdi>{product.category}</bdi>
            <StockBadge product={product} />
          </p>
        </div>
        <QuantityStepper product={product} onAdjust={onAdjust} />
      </div>
    </li>
  );
}
