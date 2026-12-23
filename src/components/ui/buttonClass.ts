import { cx } from './cx';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-brand px-6 text-surface hover:bg-brand-strong',
  secondary: 'border border-brand px-5 text-brand hover:bg-brand hover:text-surface',
  ghost: 'px-3 text-brand underline decoration-brass underline-offset-8 hover:decoration-2',
  danger: 'bg-danger px-6 text-surface hover:bg-danger-strong',
};

/** Shared by Button and by links that look like buttons. */
export function buttonClass(variant: ButtonVariant = 'primary', className?: string): string {
  return cx(
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-[3px] py-2 font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60',
    variants[variant],
    className,
  );
}
