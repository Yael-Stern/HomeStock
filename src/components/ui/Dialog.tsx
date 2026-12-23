import { X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { cx } from './cx';

interface DialogProps {
  isOpen: boolean;
  title: string;
  isWide?: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** Built on the native element, which provides the focus trap, Escape and focus return. */
export function Dialog({ isOpen, title, isWide = false, onClose, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      className={cx(
        'm-auto max-h-[90dvh] w-[calc(100%-2rem)] animate-rise overflow-y-auto rounded-[3px] border-t-4 border-brass bg-surface p-5 text-ink shadow-lifted backdrop:bg-ink/50 sm:p-8',
        isWide ? 'max-w-4xl' : 'max-w-xl',
      )}
    >
      {isOpen && (
        <>
          <header className="mb-4 flex items-start justify-between gap-4">
            <h2 id={titleId} className="text-3xl font-medium">
              {title}
            </h2>
            <button
              type="button"
              aria-label="סגירה"
              onClick={onClose}
              className="-m-2 grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-canvas"
            >
              <X aria-hidden size={20} />
            </button>
          </header>
          {children}
        </>
      )}
    </dialog>
  );
}
