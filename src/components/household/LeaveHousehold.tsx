import { useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useHousehold } from '@/hooks/useHousehold';
import { toAppError } from '@/lib/errors';
import { leaveHousehold } from '@/services/household';
import { deleteAllImages } from '@/services/image';

export function LeaveHousehold() {
  const { household, reload } = useHousehold();
  const [isOpen, setIsOpen] = useState(false);
  // Set only after the server says this is the last member, so the warning is never stale.
  const [willDelete, setWillDelete] = useState(false);

  const leave = async () => {
    try {
      // Before leaving: afterwards the user no longer has access to the files.
      if (willDelete) await deleteAllImages(household.id);
      await leaveHousehold(willDelete);
    } catch (error) {
      if (toAppError(error).code === 'last_member') setWillDelete(true);
      throw error;
    }
    await reload();
  };

  const close = () => {
    setIsOpen(false);
    setWillDelete(false);
  };

  return (
    <>
      <Button variant="ghost" onClick={() => setIsOpen(true)}>
        עזיבת משק הבית
      </Button>
      <ConfirmDialog
        isOpen={isOpen}
        title="עזיבת משק הבית"
        confirmLabel={willDelete ? 'מחיקת הנתונים ועזיבה' : 'עזיבה'}
        isDangerous
        onConfirm={leave}
        onClose={close}
      >
        {willDelete ? (
          <Alert tone="warning">
            המלאי, רשימת הקניות וההיסטוריה יימחקו לצמיתות. אי אפשר לשחזר אותם.
          </Alert>
        ) : (
          <p>הגישה למלאי ולרשימת הקניות תיפסק. כדי לחזור יהיה צורך בקוד הזמנה חדש.</p>
        )}
      </ConfirmDialog>
    </>
  );
}
