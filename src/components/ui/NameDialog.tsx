import { useState, type FormEvent } from 'react';
import { useAction } from '@/hooks/useAction';
import { Alert } from './Alert';
import { Button } from './Button';
import { Dialog } from './Dialog';
import { TextField } from './Field';

interface NameDialogProps {
  title: string;
  label: string;
  initialValue?: string;
  validate: (value: string) => string | undefined;
  onSave: (value: string) => Promise<void>;
  onClose: () => void;
}

/** Edits a single name. Render it only while open, so each opening starts fresh. */
export function NameDialog({
  title,
  label,
  initialValue = '',
  validate,
  onSave,
  onClose,
}: NameDialogProps) {
  const [value, setValue] = useState(initialValue);
  const [invalid, setInvalid] = useState<string>();
  const { run, isRunning, error } = useAction();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const message = validate(value);
    setInvalid(message);
    if (message) return;
    if (await run(() => onSave(value))) onClose();
  };

  return (
    <Dialog isOpen title={title} onClose={onClose}>
      <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-5">
        {error && <Alert tone="error">{error.message}</Alert>}
        <TextField
          label={label}
          error={invalid}
          autoComplete="off"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
        <div className="flex flex-wrap gap-3">
          <Button type="submit" isLoading={isRunning}>
            שמירה
          </Button>
          <Button variant="secondary" onClick={onClose}>
            ביטול
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
