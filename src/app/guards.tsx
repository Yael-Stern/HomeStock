import { useCallback } from 'react';
import { Navigate, Outlet, useLocation, type Location } from 'react-router';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { useSession } from '@/hooks/useAuth';
import { HouseholdContext, useHouseholdContext } from '@/hooks/useHousehold';
import { useLiveReload } from '@/hooks/useLiveReload';
import { useLoad } from '@/hooks/useLoad';
import { getMyHousehold } from '@/services/household';

/** Signed-in users only. Remembers the requested screen for after sign-in (AUTH-3). */
export function RequireAuth() {
  const session = useSession();
  const location = useLocation();
  if (session === undefined) return <LoadingState />;
  if (session === null) return <Navigate to="/login" replace state={{ from: location }} />;
  // The key drops the previous user's household when the account changes.
  return <HouseholdLoader key={session.user.id} userId={session.user.id} />;
}

function HouseholdLoader({ userId }: { userId: string }) {
  const load = useCallback(() => getMyHousehold(userId), [userId]);
  const { state, reload } = useLoad(load);
  // A removed member leaves the household screens at once (HH-3).
  useLiveReload('household_members', reload);

  if (state.status === 'loading') return <LoadingState />;
  if (state.status === 'error') {
    return (
      <main className="mx-auto max-w-xl px-4 py-16">
        <ErrorState message={state.error.message} onRetry={() => void reload()} />
      </main>
    );
  }
  return (
    <HouseholdContext value={{ userId, household: state.data, reload }}>
      <Outlet />
    </HouseholdContext>
  );
}

export function RequireHousehold() {
  const { household } = useHouseholdContext();
  const location = useLocation();
  return household ? <Outlet /> : <Navigate to="/onboarding" replace state={{ from: location }} />;
}

/** Sends users who already have a household back to the screen they asked for. */
export function RequireNoHousehold() {
  const { household } = useHouseholdContext();
  const target = useReturnPath();
  return household ? <Navigate to={target} replace /> : <Outlet />;
}

export function GuestOnly() {
  const session = useSession();
  const target = useReturnPath();
  if (session === undefined) return <LoadingState />;
  return session ? <Navigate to={target} replace /> : <Outlet />;
}

function useReturnPath(): string {
  const state = useLocation().state as { from?: Location } | null;
  const from = state?.from;
  return from ? `${from.pathname}${from.search}` : '/';
}
