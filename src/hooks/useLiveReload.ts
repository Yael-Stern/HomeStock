import { useEffect } from 'react';
import { watchTable, type LiveTable } from '@/services/realtime';

/** Reloads after changes by other members, a reconnection, or a return to the tab (HH-5). */
export function useLiveReload(table: LiveTable, reload: () => Promise<void>): void {
  useEffect(() => {
    let timer: number | undefined;
    // One action can raise several events; they become a single request.
    const schedule = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void reload(), 200);
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') schedule();
    };

    const unwatch = watchTable(table, schedule);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.clearTimeout(timer);
      unwatch();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [table, reload]);
}
