import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { NameDialog } from '@/components/ui/NameDialog';
import { Section } from '@/components/ui/Section';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { validateLocationName } from '@/domain/validation';
import { useHousehold } from '@/hooks/useHousehold';
import { useLiveReload } from '@/hooks/useLiveReload';
import { useLoad } from '@/hooks/useLoad';
import {
  addLocation,
  deleteLocation,
  listLocations,
  renameLocation,
  type StorageLocation,
} from '@/services/location';

export function LocationsSection() {
  const { household } = useHousehold();
  const load = useCallback(() => listLocations(household.id), [household.id]);
  const { state, reload } = useLoad(load);
  useLiveReload('storage_locations', reload);
  const [editing, setEditing] = useState<StorageLocation | 'new'>();
  const [deleting, setDeleting] = useState<StorageLocation>();

  const save = async (name: string) => {
    if (editing === 'new') await addLocation(household.id, name);
    else if (editing) await renameLocation(editing.id, name);
    await reload();
  };
  const remove = async () => {
    if (deleting) await deleteLocation(deleting.id);
    await reload();
  };

  return (
    <Section
      title="מיקומים בבית"
      action={
        <Button variant="secondary" onClick={() => setEditing('new')}>
          <Plus aria-hidden size={18} />
          מיקום חדש
        </Button>
      }
    >
      {state.status === 'loading' && <LoadingState />}
      {state.status === 'error' && (
        <ErrorState message={state.error.message} onRetry={() => void reload()} />
      )}
      {state.status === 'ready' && state.data.length === 0 && (
        <p className="text-muted">אין עדיין מיקומים. כדי להוסיף מוצרים צריך מיקום אחד לפחות.</p>
      )}
      {state.status === 'ready' && state.data.length > 0 && (
        <ul className="flex flex-wrap gap-1.5 border-[6px] border-[#6b4831] bg-[#6b4831]">
          {state.data.map((location) => (
            <li
              key={location.id}
              className="flex min-h-32 grow basis-60 flex-col justify-between bg-surface p-4 shadow-[inset_0_14px_18px_-14px_rgb(66_43_29/0.45)]"
            >
              <bdi className="font-display text-3xl leading-tight break-words">{location.name}</bdi>
              <div className="-mx-3 -mb-2 flex justify-end">
                <Button
                  variant="ghost"
                  aria-label={`שינוי שם: ${location.name}`}
                  onClick={() => setEditing(location)}
                >
                  <Pencil aria-hidden size={18} />
                </Button>
                <Button
                  variant="ghost"
                  aria-label={`מחיקה: ${location.name}`}
                  onClick={() => setDeleting(location)}
                >
                  <Trash2 aria-hidden size={18} />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing && (
        <NameDialog
          title={editing === 'new' ? 'מיקום חדש' : 'שינוי שם המיקום'}
          label="שם המיקום"
          initialValue={editing === 'new' ? '' : editing.name}
          validate={validateLocationName}
          onSave={save}
          onClose={() => setEditing(undefined)}
        />
      )}
      <ConfirmDialog
        isOpen={deleting !== undefined}
        title="מחיקת מיקום"
        confirmLabel="מחיקה"
        isDangerous
        onConfirm={remove}
        onClose={() => setDeleting(undefined)}
      >
        <p>
          למחוק את <bdi className="font-medium">{deleting?.name}</bdi>? אפשר למחוק רק מיקום שאין בו
          מוצרים.
        </p>
      </ConfirmDialog>
    </Section>
  );
}
