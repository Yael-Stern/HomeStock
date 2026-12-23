import { useCallback, useEffect, useRef, useState } from 'react';
import { toAppError, type AppError } from '@/lib/errors';

export type LoadState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: AppError }
  | { status: 'ready'; data: T };

/**
 * Loads on mount and whenever `load` changes, so pass a stable function.
 * `reload` keeps the current data on screen until the new data arrives.
 */
export function useLoad<T>(load: () => Promise<T>) {
  const [state, setState] = useState<LoadState<T>>({ status: 'loading' });
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const request = ++latest.current;
    let next: LoadState<T>;
    try {
      next = { status: 'ready', data: await load() };
    } catch (error) {
      next = { status: 'error', error: toAppError(error) };
    }
    // An older response must not replace a newer one.
    if (request !== latest.current) return;
    setState((current) => {
      // Losing the connection should not wipe a screen that is already filled.
      const keepCurrent =
        current.status === 'ready' && next.status === 'error' && next.error.code === 'network';
      return keepCurrent ? current : next;
    });
  }, [load]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { state, reload };
}
