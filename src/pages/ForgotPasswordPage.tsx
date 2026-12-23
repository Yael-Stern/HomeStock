import { useState, type FormEvent } from 'react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Field';
import { TextLink } from '@/components/ui/TextLink';
import { validateEmail } from '@/domain/validation';
import { useAction } from '@/hooks/useAction';
import { requestPasswordReset } from '@/services/auth';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string>();
  const [isSent, setIsSent] = useState(false);
  const { run, isRunning, error } = useAction();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const invalid = validateEmail(email);
    setEmailError(invalid);
    if (invalid) return;
    void run(async () => {
      await requestPasswordReset(email);
      setIsSent(true);
    });
  };

  return (
    <AuthLayout title="איפוס סיסמה">
      {isSent ? (
        <Alert tone="success">
          אם הכתובת רשומה במערכת, נשלח אליה קישור לבחירת סיסמה חדשה. כדאי לבדוק גם בדואר הזבל.
        </Alert>
      ) : (
        <form noValidate onSubmit={submit} className="flex flex-col gap-4">
          {error && <Alert tone="error">{error.message}</Alert>}
          <TextField
            label={'דוא"ל'}
            hint="נשלח לכתובת הזאת קישור לבחירת סיסמה חדשה."
            error={emailError}
            type="email"
            autoComplete="email"
            dir="ltr"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <Button type="submit" isLoading={isRunning}>
            שליחת קישור
          </Button>
        </form>
      )}
      <TextLink to="/login">חזרה לכניסה</TextLink>
    </AuthLayout>
  );
}
