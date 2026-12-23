import { Copy, Plus } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { useAction } from '@/hooks/useAction';
import { useHousehold } from '@/hooks/useHousehold';
import { useLoad } from '@/hooks/useLoad';
import { cancelInvitation, createInvitation, listActiveInvitations } from '@/services/household';

const dateFormat = new Intl.DateTimeFormat('he-IL', { dateStyle: 'medium', timeStyle: 'short' });

function NewCode({ code }: { code: string }) {
  const [copyResult, setCopyResult] = useState<'copied' | 'failed'>();
  const copy = () => {
    navigator.clipboard.writeText(code).then(
      () => setCopyResult('copied'),
      () => setCopyResult('failed'),
    );
  };

  return (
    <div className="relative bg-sand p-6 sm:p-8">
      {/* The notches of a tear-off ticket */}
      <span aria-hidden className="absolute -start-3 top-1/2 size-6 -translate-y-1/2 rounded-full bg-canvas" />
      <span aria-hidden className="absolute -end-3 top-1/2 size-6 -translate-y-1/2 rounded-full bg-canvas" />
      <p>הקוד מוצג פעם אחת בלבד. הוא מתאים להצטרפות אחת, ותקף ל-7 ימים.</p>
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-dashed border-brand pt-5">
        <code dir="ltr" className="font-sans text-3xl font-semibold tracking-[0.18em] select-all sm:text-4xl">
          {code}
        </code>
        <Button variant="secondary" onClick={copy}>
          <Copy aria-hidden size={18} />
          העתקה
        </Button>
        <span role="status">
          {copyResult === 'copied' && 'הועתק'}
          {copyResult === 'failed' && 'ההעתקה נכשלה. אפשר לסמן את הקוד ולהעתיק ידנית.'}
        </span>
      </div>
    </div>
  );
}

export function InvitationsSection() {
  const { household } = useHousehold();
  const load = useCallback(() => listActiveInvitations(household.id), [household.id]);
  const { state, reload } = useLoad(load);
  const [code, setCode] = useState<string>();
  const { run, isRunning, error } = useAction();

  const create = () =>
    void run(async () => {
      setCode(await createInvitation());
      await reload();
    });
  const cancel = (id: string) =>
    void run(async () => {
      await cancelInvitation(id);
      // The displayed code may be the cancelled one.
      setCode(undefined);
      await reload();
    });

  return (
    <Section
      title="הזמנות"
      action={
        <Button isLoading={isRunning} onClick={create}>
          <Plus aria-hidden size={18} />
          קוד הזמנה חדש
        </Button>
      }
    >
      {error && <Alert tone="error">{error.message}</Alert>}
      {code && <NewCode key={code} code={code} />}
      {state.status === 'loading' && <LoadingState />}
      {state.status === 'error' && (
        <ErrorState message={state.error.message} onRetry={() => void reload()} />
      )}
      {state.status === 'ready' && state.data.length === 0 && (
        <p className="text-muted">אין הזמנות פעילות.</p>
      )}
      {state.status === 'ready' && state.data.length > 0 && (
        <ul className="divide-y divide-line">
          {state.data.map(({ id, expiresAt }) => {
            const expiry = dateFormat.format(new Date(expiresAt));
            return (
              <li key={id} className="flex flex-wrap items-center justify-between gap-3 py-2">
                הזמנה בתוקף עד {expiry}
                <Button
                  variant="ghost"
                  disabled={isRunning}
                  aria-label={`ביטול ההזמנה שבתוקף עד ${expiry}`}
                  onClick={() => cancel(id)}
                >
                  ביטול
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </Section>
  );
}
