import { useCallback, useState } from 'react';
import { toAppError, type AppError } from '@/lib/errors';

/** Tracks one user action. `run` resolves to whether it succeeded, and never rejects. */
export function useAction() {
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<AppError>();

  const run = useCallback(async (action: () => Promise<void>): Promise<boolean> => {
    setIsRunning(true);
    setError(undefined);
    try {
      await action();
      return true;
    } catch (caught) {
      setError(toAppError(caught));
      return false;
    } finally {
      setIsRunning(false);
    }
  }, []);

  const clearError = useCallback(() => setError(undefined), []);
  return { run, isRunning, error, clearError };
}
