import { RouterProvider } from 'react-router/dom';
import { AuthProvider } from '@/hooks/AuthProvider';
import { envResult } from '@/lib/env';
import { SetupPage } from '@/pages/SetupPage';
import { router } from './router';

export function App() {
  if (!envResult.ok) return <SetupPage invalid={envResult.invalid} />;
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}
