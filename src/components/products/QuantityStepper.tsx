import { Minus, Plus } from 'lucide-react';
import { cx } from '@/components/ui/cx';
import { units } from '@/domain/catalog';
import { formatNumber, quantityStep, type Product } from '@/domain/stock';

interface QuantityStepperProps {
  product: Product;
  onAdjust: (productId: string, delta: number) => Promise<void>;
  isLarge?: boolean;
}

const buttonClass =
  'grid size-11 shrink-0 place-items-center rounded-full border border-control text-brand transition-colors hover:border-brand hover:bg-brand hover:text-surface disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-brand';

export function QuantityStepper({ product, onAdjust, isLarge = false }: QuantityStepperProps) {
  const change = (direction: 1 | -1) => void onAdjust(product.id, quantityStep(product, direction));
  return (
    <div
      role="group"
      aria-label={`כמות: ${product.name}`}
      className={cx('flex items-center', isLarge ? 'gap-6' : 'justify-between gap-1')}
    >
      <button type="button" aria-label="הוספה" className={buttonClass} onClick={() => change(1)}>
        <Plus aria-hidden size={18} />
      </button>
      <output className="min-w-0 text-center leading-none">
        <span
          className={cx(
            'block font-display font-medium tabular-nums',
            isLarge ? 'text-7xl' : 'text-2xl',
          )}
        >
          {formatNumber(product.quantity)}
        </span>{' '}
        <span className={cx('text-muted', isLarge ? 'text-lg' : 'text-xs')}>{units[product.unit]}</span>
      </output>
      <button
        type="button"
        aria-label="הפחתה"
        disabled={product.quantity <= 0}
        className={buttonClass}
        onClick={() => change(-1)}
      >
        <Minus aria-hidden size={18} />
      </button>
    </div>
  );
}
