import { useState, type FormEvent } from 'react';
import { useLocation } from 'react-router';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Field';
import { TextLink } from '@/components/ui/TextLink';
import {
  PASSWORD_MIN_LENGTH,
  validateDisplayName,
  validateEmail,
  validatePassword,
} from '@/domain/validation';
import { useAction } from '@/hooks/useAction';
import { signUp } from '@/services/auth';

export function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showErrors, setShowErrors] = useState(false);
  const [isAwaitingEmail, setIsAwaitingEmail] = useState(false);
  const { run, isRunning, error } = useAction();
  const location = useLocation();

  const errors = {
    name: validateDisplayName(name),
    email: validateEmail(email),
    password: validatePassword(password),
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setShowErrors(true);
    if (Object.values(errors).some(Boolean)) return;
    void run(async () => {
      const { needsConfirmation } = await signUp(name, email, password);
      setIsAwaitingEmail(needsConfirmation);
    });
  };

  if (isAwaitingEmail) {
    return (
      <AuthLayout title={'נשאר לאשר את הדוא"ל'}>
        <Alert tone="success">
          שלחנו הודעה אל <bdi>{email.trim()}</bdi>. לחיצה על הקישור שבה תשלים את ההרשמה.
        </Alert>
        <TextLink to="/login" state={location.state}>
          חזרה לכניסה
        </TextLink>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="יצירת חשבון">
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        {error && <Alert tone="error">{error.message}</Alert>}
        <TextField
          label="שם"
          hint="כך יופיע השם אצל בני הבית."
          error={showErrors ? errors.name : undefined}
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <TextField
          label={'דוא"ל'}
          error={showErrors ? errors.email : undefined}
          type="email"
          autoComplete="email"
          dir="ltr"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <TextField
          label="סיסמה"
          hint={`${PASSWORD_MIN_LENGTH} תווים לפחות.`}
          error={showErrors ? errors.password : undefined}
          type="password"
          autoComplete="new-password"
          dir="ltr"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <Button type="submit" isLoading={isRunning}>
          יצירת חשבון
        </Button>
      </form>
      <p>
        כבר יש חשבון?{' '}
        <TextLink to="/login" state={location.state}>
          כניסה
        </TextLink>
      </p>
    </AuthLayout>
  );
}
