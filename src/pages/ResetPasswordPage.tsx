import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Field';
import { LoadingState } from '@/components/ui/states';
import { TextLink } from '@/components/ui/TextLink';
import { PASSWORD_MIN_LENGTH, validatePassword } from '@/domain/validation';
import { useAction } from '@/hooks/useAction';
import { useSession } from '@/hooks/useAuth';
import { updatePassword } from '@/services/auth';

export function ResetPasswordPage() {
  const session = useSession();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string>();
  const { run, isRunning, error } = useAction();

  if (session === undefined) return <LoadingState />;
  if (session === null) {
    return (
      <AuthLayout title="הקישור אינו בתוקף">
        <p>ייתכן שפג תוקפו או שכבר נעשה בו שימוש.</p>
        <TextLink to="/forgot-password">בקשת קישור חדש</TextLink>
      </AuthLayout>
    );
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const invalid = validatePassword(password);
    setPasswordError(invalid);
    if (invalid) return;
    if (await run(() => updatePassword(password))) await navigate('/', { replace: true });
  };

  return (
    <AuthLayout title="בחירת סיסמה חדשה">
      <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
        {error && <Alert tone="error">{error.message}</Alert>}
        <TextField
          label="סיסמה חדשה"
          hint={`${PASSWORD_MIN_LENGTH} תווים לפחות.`}
          error={passwordError}
          type="password"
          autoComplete="new-password"
          dir="ltr"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <Button type="submit" isLoading={isRunning}>
          שמירת הסיסמה
        </Button>
      </form>
    </AuthLayout>
  );
}
