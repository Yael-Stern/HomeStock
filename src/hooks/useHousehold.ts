import { createContext, use } from 'react';
import type { Household } from '@/services/household';

export interface HouseholdContextValue {
  userId: string;
  household: Household | null;
  reload: () => Promise<void>;
}

export const HouseholdContext = createContext<HouseholdContextValue | null>(null);

export function useHouseholdContext(): HouseholdContextValue {
  const value = use(HouseholdContext);
  if (!value) throw new Error('Used outside RequireAuth');
  return value;
}

/** For screens behind RequireHousehold, where a household always exists. */
export function useHousehold() {
  const { household, ...rest } = useHouseholdContext();
  if (!household) throw new Error('Used outside RequireHousehold');
  return { household, ...rest };
}
