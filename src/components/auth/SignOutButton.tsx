import { LogOut } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { useAction } from '@/hooks/useAction';
import { signOut } from '@/services/auth';

export function SignOutButton() {
  const { run, isRunning, error } = useAction();
  return (
    <div className="flex flex-col items-start gap-3">
      {error && <Alert tone="error">{error.message}</Alert>}
      <Button variant="ghost" isLoading={isRunning} onClick={() => void run(signOut)}>
        <LogOut aria-hidden size={18} />
        יציאה מהחשבון
      </Button>
    </div>
  );
}
