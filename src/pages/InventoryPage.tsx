import { Package, Plus, SearchX } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { CatalogDialog } from '@/components/products/CatalogDialog';
import { ProductFormDialog } from '@/components/products/ProductFormDialog';
import { ShelfProduct } from '@/components/products/ShelfProduct';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { SelectField, TextField } from '@/components/ui/Field';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { filterProducts, type ProductFilter } from '@/domain/stock';
import { useInventory } from '@/hooks/useInventory';

const noFilter: ProductFilter = { search: '', category: '', locationId: '', onlyLow: false };

const fromParams = (params: URLSearchParams): ProductFilter => ({
  search: params.get('q') ?? '',
  category: params.get('category') ?? '',
  locationId: params.get('location') ?? '',
  onlyLow: params.get('low') === '1',
});

const toParams = ({ search, category, locationId, onlyLow }: ProductFilter) => ({
  ...(search && { q: search }),
  ...(category && { category }),
  ...(locationId && { location: locationId }),
  ...(onlyLow && { low: '1' }),
});

export function InventoryPage() {
  const { state, reload, adjust, adjustError } = useInventory();
  // Mirrored in the address, so the filter survives opening a product and going back.
  const [params, setParams] = useSearchParams();
  // The dashboard links straight to these dialogs.
  const [dialog, setDialog] = useState(() => {
    if (params.get('add') === '1') return 'form';
    return params.get('catalog') === '1' ? 'catalog' : undefined;
  });
  const closeDialog = () => {
    setDialog(undefined);
    // Drops the request from the address, so refreshing does not open the dialog again.
    setParams(toParams(filter), { replace: true, preventScrollReset: true });
  };
  const [filter, setFilter] = useState(() => fromParams(params));
  const applyFilter = (next: ProductFilter) => {
    setFilter(next);
    setParams(toParams(next), { replace: true, preventScrollReset: true });
  };
  const changeFilter = (change: Partial<ProductFilter>) => applyFilter({ ...filter, ...change });

  if (state.status === 'loading') return <LoadingState />;
  if (state.status === 'error') {
    return <ErrorState message={state.error.message} onRetry={() => void reload()} />;
  }

  const { products, locations } = state.data;
  const visible = filterProducts(products, filter);
  const shelves = locations
    .map(({ id, name }) => ({ id, name, items: visible.filter((p) => p.locationId === id) }))
    .filter(({ items }) => items.length > 0);
  const usedCategories = [...new Set(products.map(({ category }) => category))].toSorted((a, b) =>
    a.localeCompare(b, 'he'),
  );
  const addButtons = (
    <div className="flex flex-wrap justify-center gap-3">
      <Button onClick={() => setDialog('form')}>
        <Plus aria-hidden size={18} />
        הוספת מוצר
      </Button>
      <Button variant="secondary" onClick={() => setDialog('catalog')}>
        קטלוג מוצרים
      </Button>
    </div>
  );

  return (
    <>
      <PageHeader title="מלאי" actions={products.length > 0 && addButtons} />
      {products.length === 0 ? (
        <EmptyState
          icon={Package}
          title="המלאי עדיין ריק"
          description="אפשר לסמן מוצרים מוכנים בקטלוג, או להוסיף מוצר משלכם."
          action={addButtons}
        />
      ) : (
        <div className="flex flex-col gap-6">
          <search className="grid grid-cols-2 items-end gap-x-6 gap-y-4 lg:grid-cols-[2fr_1fr_1fr_auto] lg:gap-x-10">
            <div className="col-span-2 lg:col-span-1">
              <TextField
                label="חיפוש"
                type="search"
                placeholder="שם מוצר"
                value={filter.search}
                onChange={(event) => changeFilter({ search: event.target.value })}
              />
            </div>
            <SelectField
              label="קטגוריה"
              value={filter.category}
              onChange={(event) => changeFilter({ category: event.target.value })}
            >
              <option value="">כל הקטגוריות</option>
              {usedCategories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </SelectField>
            <SelectField
              label="מיקום"
              value={filter.locationId}
              onChange={(event) => changeFilter({ locationId: event.target.value })}
            >
              <option value="">כל המיקומים</option>
              {locations.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </SelectField>
            <label className="col-span-2 flex min-h-11 lg:col-span-1 w-fit items-center gap-2.5">
              <input
                type="checkbox"
                className="size-5 accent-brand"
                checked={filter.onlyLow}
                onChange={(event) => changeFilter({ onlyLow: event.target.checked })}
              />
              רק מלאי נמוך
            </label>
          </search>
          {adjustError && <Alert tone="error">{adjustError.message}</Alert>}
          <p role="status" className="text-sm text-muted">
            {visible.length === products.length
              ? `מוצרים: ${products.length}`
              : `מוצגים ${visible.length} מתוך ${products.length} מוצרים`}
          </p>
          {visible.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="לא נמצאו מוצרים מתאימים"
              action={
                <Button variant="secondary" onClick={() => applyFilter(noFilter)}>
                  ניקוי הסינון
                </Button>
              }
            />
          ) : (
            <div className="flex flex-col gap-8">
              {shelves.map(({ id, name, items }) => (
                <section
                  key={id}
                  aria-labelledby={`shelf-${id}`}
                  className="grid gap-x-10 gap-y-2 lg:grid-cols-[12rem_1fr]"
                >
                  <header className="flex items-baseline gap-3 lg:flex-col lg:gap-1 lg:pt-28">
                    <h2 id={`shelf-${id}`} className="text-4xl leading-none font-medium break-words lg:text-5xl">
                      {name}
                    </h2>
                    <p className="text-muted">{items.length === 1 ? 'מוצר אחד' : `${items.length} מוצרים`}</p>
                  </header>
                  <ul className="shelf grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4">
                    {items.map((product) => (
                      <ShelfProduct key={product.id} product={product} onAdjust={adjust} />
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </div>
      )}
      {dialog === 'catalog' && (
        <CatalogDialog inventory={state.data} onSaved={reload} onClose={closeDialog} />
      )}
      {dialog === 'form' && (
        <ProductFormDialog
          inventory={state.data}
          onSaved={reload}
          onClose={closeDialog}
        />
      )}
    </>
  );
}
