import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Alert } from './Alert';
import { Button } from './Button';
import { Spinner } from './Spinner';

export function LoadingState({ label = 'טוען…' }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-16 text-muted">
      <Spinner size={22} />
      {label}
    </div>
  );
}

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center py-10 text-center">
      <span className="niche grid h-36 w-28 place-items-center text-brand">
        <Icon aria-hidden size={40} strokeWidth={1.25} />
      </span>
      <span aria-hidden className="shelf-board w-44" />
      <h2 className="mt-7 text-3xl font-medium">{title}</h2>
      {description && <p className="mt-1 max-w-prose text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-start gap-4">
      <Alert tone="error">{message}</Alert>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          ניסיון נוסף
        </Button>
      )}
    </div>
  );
}
