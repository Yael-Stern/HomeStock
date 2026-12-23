import type { ReactNode } from 'react';
import { useAction } from '@/hooks/useAction';
import { Alert } from './Alert';
import { Button } from './Button';
import { Dialog } from './Dialog';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  confirmLabel: string;
  isDangerous?: boolean;
  onConfirm: () => Promise<void>;
  onClose: () => void;
  children: ReactNode;
}

/** Closes after `onConfirm` succeeds; on failure stays open and shows the error. */
export function ConfirmDialog({
  isOpen,
  title,
  confirmLabel,
  isDangerous = false,
  onConfirm,
  onClose,
  children,
}: ConfirmDialogProps) {
  const { run, isRunning, error, clearError } = useAction();

  const close = () => {
    clearError();
    onClose();
  };
  const confirm = async () => {
    if (await run(onConfirm)) close();
  };

  return (
    <Dialog isOpen={isOpen} title={title} onClose={close}>
      <div className="flex flex-col gap-5">
        <div>{children}</div>
        {error && <Alert tone="error">{error.message}</Alert>}
        <div className="flex flex-wrap gap-3">
          <Button
            variant={isDangerous ? 'danger' : 'primary'}
            isLoading={isRunning}
            onClick={() => void confirm()}
          >
            {confirmLabel}
          </Button>
          <Button variant="secondary" onClick={close}>
            ביטול
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
