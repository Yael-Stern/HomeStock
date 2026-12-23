import { Pencil, SearchX, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { ProductActivity } from '@/components/products/ProductActivity';
import { ProductFormDialog } from '@/components/products/ProductFormDialog';
import { ProductFigure } from '@/components/products/ProductFigure';
import { QuantityStepper } from '@/components/products/QuantityStepper';
import { StockBadge } from '@/components/products/StockBadge';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { TextLink } from '@/components/ui/TextLink';
import { formatQuantity } from '@/domain/stock';
import { useInventory, type InventoryItem } from '@/hooks/useInventory';
import { deleteProduct } from '@/services/product';

const dateFormat = new Intl.DateTimeFormat('he-IL', { dateStyle: 'medium', timeStyle: 'short' });

export function ProductPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { state, reload, adjust, adjustError } = useInventory();
  // A snapshot: live updates must not change the version being edited.
  const [editing, setEditing] = useState<InventoryItem>();
  const [isDeleting, setIsDeleting] = useState(false);

  if (state.status === 'loading') return <LoadingState />;
  if (state.status === 'error') {
    return <ErrorState message={state.error.message} onRetry={() => void reload()} />;
  }

  const product = state.data.products.find(({ id }) => id === productId);
  if (!product) {
    return (
      <EmptyState
        icon={SearchX}
        title="המוצר לא נמצא"
        description="ייתכן שאחד מבני הבית מחק אותו."
        action={<TextLink to="/inventory">חזרה למלאי</TextLink>}
      />
    );
  }

  const remove = async () => {
    await deleteProduct(product);
    await navigate('/inventory', { replace: true });
  };

  const details: Array<[string, string]> = [
    ['כמות מינימום', formatQuantity(product.minimumQuantity, product.unit)],
    ['נוסף', dateFormat.format(new Date(product.createdAt))],
    ['עודכן', dateFormat.format(new Date(product.updatedAt))],
  ];

  return (
    <>
      <TextLink to="/inventory">חזרה למלאי</TextLink>
      <div className="mt-6 mb-16 grid items-end gap-x-16 gap-y-10 lg:mb-24 lg:grid-cols-[24rem_1fr]">
        <div className="mx-auto w-full max-w-72 lg:max-w-none">
          <div className="niche mx-6 flex h-80 items-end justify-center lg:h-[28rem]">
            <ProductFigure product={product} className="w-44 lg:w-60" />
          </div>
          <div aria-hidden className="shelf-board" />
        </div>
        <div className="min-w-0">
          <p className="text-lg text-muted">
            <bdi>{product.category}</bdi>, ב<bdi>{product.locationName}</bdi>
          </p>
          <h1 className="mt-3 text-6xl leading-none font-medium break-words sm:text-7xl">{product.name}</h1>
          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
            <QuantityStepper product={product} onAdjust={adjust} isLarge />
            <StockBadge product={product} />
          </div>
          {adjustError && (
            <div className="mt-5">
              <Alert tone="error">{adjustError.message}</Alert>
            </div>
          )}
          <dl className="mt-10 grid gap-x-8 border-t border-brand sm:grid-cols-3">
            {details.map(([label, value]) => (
              <div key={label} className="border-b border-line py-3 sm:border-b-0">
                <dt className="text-sm text-muted">{label}</dt>
                <dd className="mt-0.5 font-medium break-words">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 flex flex-wrap gap-4">
            <Button variant="secondary" onClick={() => setEditing(product)}>
              <Pencil aria-hidden size={18} />
              עריכה
            </Button>
            <Button variant="ghost" onClick={() => setIsDeleting(true)}>
              <Trash2 aria-hidden size={18} />
              מחיקה
            </Button>
          </div>
        </div>
      </div>
      <ProductActivity productId={product.id} locations={state.data.locations} />
      {editing && (
        <ProductFormDialog
          product={editing}
          inventory={state.data}
          onSaved={reload}
          onClose={() => setEditing(undefined)}
        />
      )}
      <ConfirmDialog
        isOpen={isDeleting}
        title="מחיקת מוצר"
        confirmLabel="מחיקה"
        isDangerous
        onConfirm={remove}
        onClose={() => setIsDeleting(false)}
      >
        <p>
          למחוק את <bdi className="font-medium">{product.name}</bdi> מהמלאי? אם הוא ממתין ברשימת
          הקניות, הוא יוסר גם משם.
        </p>
      </ConfirmDialog>
    </>
  );
}
