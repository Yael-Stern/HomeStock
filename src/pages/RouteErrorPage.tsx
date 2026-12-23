import { useRouteError } from 'react-router';
import { ErrorState } from '@/components/ui/states';
import { toAppError } from '@/lib/errors';

export function RouteErrorPage() {
  const error = toAppError(useRouteError());
  return <ErrorState message={error.message} onRetry={() => window.location.reload()} />;
}
