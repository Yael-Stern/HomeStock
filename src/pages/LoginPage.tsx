import { useState, type FormEvent } from 'react';
import { useLocation } from 'react-router';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Field';
import { TextLink } from '@/components/ui/TextLink';
import { useAction } from '@/hooks/useAction';
import { signIn } from '@/services/auth';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { run, isRunning, error } = useAction();
  const location = useLocation();

  // On success GuestOnly moves on to the requested screen.
  const submit = (event: FormEvent) => {
    event.preventDefault();
    void run(() => signIn(email, password));
  };

  return (
    <AuthLayout title="כניסה">
      <form onSubmit={submit} className="flex flex-col gap-4">
        {error && <Alert tone="error">{error.message}</Alert>}
        <TextField
          label={'דוא"ל'}
          type="email"
          autoComplete="email"
          dir="ltr"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <TextField
          label="סיסמה"
          type="password"
          autoComplete="current-password"
          dir="ltr"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <Button type="submit" isLoading={isRunning}>
          כניסה
        </Button>
      </form>
      <div className="flex flex-wrap justify-between gap-3">
        <TextLink to="/register" state={location.state}>
          יצירת חשבון חדש
        </TextLink>
        <TextLink to="/forgot-password">שכחתי סיסמה</TextLink>
      </div>
    </AuthLayout>
  );
}
