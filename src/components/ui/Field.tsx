import { useId, type ComponentProps, type ReactNode } from 'react';
import { cx } from './cx';

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
}

interface ControlProps {
  id: string;
  'aria-invalid': true | undefined;
  'aria-describedby': string | undefined;
}

function Field({
  label,
  hint,
  error,
  children,
}: FieldProps & { children: (control: ControlProps) => ReactNode }) {
  const id = useId();
  const note = error ?? hint;
  const noteId = `${id}-note`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-muted">
        {label}
      </label>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': note ? noteId : undefined,
      })}
      {note && (
        <p id={noteId} className={cx('text-sm', error ? 'text-danger' : 'text-muted')}>
          {note}
        </p>
      )}
    </div>
  );
}

const controlClass =
  'min-h-11 w-full rounded-none border-b border-control bg-transparent px-0.5 py-2 text-lg transition-colors focus:border-brand focus:bg-brand-soft/60 focus:outline-none focus:shadow-[0_1px_0_var(--color-brand)] placeholder:text-muted disabled:opacity-60 aria-invalid:border-danger';

export function TextField({
  label,
  hint,
  error,
  className,
  ...rest
}: FieldProps & ComponentProps<'input'>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => <input className={cx(controlClass, className)} {...rest} {...control} />}
    </Field>
  );
}

/** Free text with suggestions. */
export function ComboField({
  label,
  hint,
  error,
  className,
  options,
  ...rest
}: FieldProps & Omit<ComponentProps<'input'>, 'list'> & { options: string[] }) {
  const listId = useId();
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => (
        <>
          <input className={cx(controlClass, className)} {...rest} {...control} list={listId} />
          <datalist id={listId}>
            {options.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </datalist>
        </>
      )}
    </Field>
  );
}

export function SelectField({
  label,
  hint,
  error,
  className,
  children,
  ...rest
}: FieldProps & ComponentProps<'select'>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => (
        <select className={cx(controlClass, 'select-arrow', className)} {...rest} {...control}>
          {children}
        </select>
      )}
    </Field>
  );
}
