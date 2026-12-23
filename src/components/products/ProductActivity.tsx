import { useCallback, useMemo } from 'react';
import { Section } from '@/components/ui/Section';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { describeActivity } from '@/domain/activity';
import { useLiveReload } from '@/hooks/useLiveReload';
import { useLoad } from '@/hooks/useLoad';
import { listProductActivity } from '@/services/activity';
import { listMembers } from '@/services/household';
import type { StorageLocation } from '@/services/location';

const dateFormat = new Intl.DateTimeFormat('he-IL', { dateStyle: 'medium', timeStyle: 'short' });

export function ProductActivity({
  productId,
  locations,
}: {
  productId: string;
  locations: StorageLocation[];
}) {
  const load = useCallback(async () => {
    const [entries, members] = await Promise.all([listProductActivity(productId), listMembers()]);
    return { entries, names: new Map(members.map((m) => [m.userId, m.displayName])) };
  }, [productId]);
  const { state, reload } = useLoad(load);
  useLiveReload('products', reload);
  const locationNames = useMemo(() => new Map(locations.map(({ id, name }) => [id, name])), [locations]);

  return (
    <Section title="פעולות אחרונות">
      {state.status === 'loading' && <LoadingState />}
      {state.status === 'error' && (
        <ErrorState message={state.error.message} onRetry={() => void reload()} />
      )}
      {state.status === 'ready' && (
        <ul className="border-s border-brass">
          {state.data.entries.map((entry) => (
            <li key={entry.id} className="relative pb-7 ps-7 before:absolute before:-start-[5px] before:top-2 before:size-[9px] before:rounded-full before:bg-brass last:pb-0">
              {describeActivity(entry, locationNames).map((line) => (
                <p key={line} className="font-display text-xl break-words">
                  {line}
                </p>
              ))}
              <p className="text-sm text-muted">
                <bdi>{state.data.names.get(entry.userId ?? '') ?? 'חבר לשעבר'}</bdi>,{' '}
                {dateFormat.format(new Date(entry.createdAt))}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
