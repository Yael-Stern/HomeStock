import { useState, type FormEvent } from 'react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { SignOutButton } from '@/components/auth/SignOutButton';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Field';
import { validateHouseholdName, validateInvitationCode } from '@/domain/validation';
import { useAction } from '@/hooks/useAction';
import { useHouseholdContext } from '@/hooks/useHousehold';
import { createHousehold, joinHousehold } from '@/services/household';

interface OnboardingFormProps {
  title: string;
  label: string;
  hint: string;
  submitLabel: string;
  isCode?: boolean;
  validate: (value: string) => string | undefined;
  onSubmit: (value: string) => Promise<void>;
}

function OnboardingForm({
  title,
  label,
  hint,
  submitLabel,
  isCode = false,
  validate,
  onSubmit,
}: OnboardingFormProps) {
  const { reload } = useHouseholdContext();
  const [value, setValue] = useState('');
  const [invalid, setInvalid] = useState<string>();
  const { run, isRunning, error } = useAction();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const message = validate(value);
    setInvalid(message);
    if (message) return;
    void run(async () => {
      await onSubmit(value);
      await reload();
    });
  };

  return (
    <form
      noValidate
      onSubmit={submit}
      className="flex flex-col gap-4 border-t border-brand pt-5"
    >
      <h2 className="text-2xl font-medium">{title}</h2>
      {error && <Alert tone="error">{error.message}</Alert>}
      <TextField
        label={label}
        hint={hint}
        error={invalid}
        dir={isCode ? 'ltr' : undefined}
        autoComplete="off"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <Button type="submit" variant={isCode ? 'secondary' : 'primary'} isLoading={isRunning}>
        {submitLabel}
      </Button>
    </form>
  );
}

export function OnboardingPage() {
  return (
    <AuthLayout title="הבית שלך ב-HomeStock">
      <OnboardingForm
        title="משק בית חדש"
        label="שם משק הבית"
        hint="למשל: משפחת כהן."
        submitLabel="יצירת משק בית"
        validate={validateHouseholdName}
        onSubmit={createHousehold}
      />
      <OnboardingForm
        title="הצטרפות לבית קיים"
        label="קוד הזמנה"
        hint="את הקוד מקבלים ממנהל משק הבית."
        submitLabel="הצטרפות"
        isCode
        validate={validateInvitationCode}
        onSubmit={joinHousehold}
      />
      <SignOutButton />
    </AuthLayout>
  );
}
