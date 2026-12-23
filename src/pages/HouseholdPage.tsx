import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { SignOutButton } from '@/components/auth/SignOutButton';
import { InvitationsSection } from '@/components/household/InvitationsSection';
import { LeaveHousehold } from '@/components/household/LeaveHousehold';
import { LocationsSection } from '@/components/household/LocationsSection';
import { MembersSection } from '@/components/household/MembersSection';
import { Button } from '@/components/ui/Button';
import { NameDialog } from '@/components/ui/NameDialog';
import { PageHeader } from '@/components/ui/PageHeader';
import { validateHouseholdName } from '@/domain/validation';
import { useHousehold } from '@/hooks/useHousehold';
import { renameHousehold } from '@/services/household';

export function HouseholdPage() {
  const { household, reload } = useHousehold();
  const [isRenaming, setIsRenaming] = useState(false);
  const isOwner = household.role === 'owner';

  const rename = async (name: string) => {
    await renameHousehold(household.id, name);
    await reload();
  };

  return (
    <>
      <PageHeader
        title={household.name}
        description="בני הבית, הזמנות ומיקומים"
        actions={
          isOwner && (
            <Button variant="secondary" onClick={() => setIsRenaming(true)}>
              <Pencil aria-hidden size={18} />
              שינוי שם
            </Button>
          )
        }
      />
      <div className="flex flex-col gap-14 lg:gap-20">
        <MembersSection />
        {isOwner && <InvitationsSection />}
        <LocationsSection />
        <div className="flex flex-wrap justify-between gap-3 border-t border-brand pt-4">
          <SignOutButton />
          <LeaveHousehold />
        </div>
      </div>
      {isRenaming && (
        <NameDialog
          title="שינוי שם משק הבית"
          label="שם משק הבית"
          initialValue={household.name}
          validate={validateHouseholdName}
          onSave={rename}
          onClose={() => setIsRenaming(false)}
        />
      )}
    </>
  );
}
