import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Section } from '@/components/ui/Section';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { useHousehold } from '@/hooks/useHousehold';
import { useLiveReload } from '@/hooks/useLiveReload';
import { useLoad } from '@/hooks/useLoad';
import { listMembers, makeOwner, removeMember, type Member } from '@/services/household';

export function MembersSection() {
  const { household, userId } = useHousehold();
  const { state, reload } = useLoad(listMembers);
  useLiveReload('household_members', reload);
  const [pending, setPending] = useState<{ kind: 'remove' | 'promote'; member: Member }>();
  const isOwner = household.role === 'owner';

  const confirm = async () => {
    if (!pending) return;
    await (pending.kind === 'remove' ? removeMember : makeOwner)(pending.member.userId);
    await reload();
  };

  return (
    <Section title="בני הבית">
      {state.status === 'loading' && <LoadingState />}
      {state.status === 'error' && (
        <ErrorState message={state.error.message} onRetry={() => void reload()} />
      )}
      {state.status === 'ready' && (
        <ul>
          {state.data.map((member) => (
            <li
              key={member.userId}
              className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line py-4 first:pt-0"
            >
              <div className="min-w-0 flex-1">
                <p className="font-display text-3xl leading-tight break-words">
                  <bdi>{member.displayName}</bdi>
                  {member.userId === userId && <span className="font-sans text-base text-muted"> (החשבון שלך)</span>}
                </p>
                <p className="text-sm text-muted">{member.role === 'owner' ? 'ניהול' : 'חברות רגילה'}</p>
              </div>
              {isOwner && member.userId !== userId && (
                <div className="flex gap-1">
                  {member.role === 'member' && (
                    <Button
                      variant="ghost"
                      aria-label={`מינוי לניהול: ${member.displayName}`}
                      onClick={() => setPending({ kind: 'promote', member })}
                    >
                      מינוי לניהול
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    aria-label={`הסרה: ${member.displayName}`}
                    onClick={() => setPending({ kind: 'remove', member })}
                  >
                    הסרה
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog
        isOpen={pending !== undefined}
        title={pending?.kind === 'remove' ? 'הסרה ממשק הבית' : 'מינוי לניהול'}
        confirmLabel={pending?.kind === 'remove' ? 'הסרה' : 'מינוי'}
        isDangerous={pending?.kind === 'remove'}
        onConfirm={confirm}
        onClose={() => setPending(undefined)}
      >
        <p>
          <bdi className="font-medium">{pending?.member.displayName}</bdi>
          {pending?.kind === 'remove'
            ? ' – הגישה למלאי ולרשימת הקניות תיחסם מיד.'
            : ' – תינתן הרשאה להזמין ולהסיר בני בית ולשנות את שם הבית.'}
        </p>
      </ConfirmDialog>
    </Section>
  );
}
