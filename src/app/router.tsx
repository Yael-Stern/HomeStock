import { createBrowserRouter } from 'react-router';
import { AssistantPage } from '@/pages/AssistantPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage';
import { HouseholdPage } from '@/pages/HouseholdPage';
import { InventoryPage } from '@/pages/InventoryPage';
import { LoginPage } from '@/pages/LoginPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { OnboardingPage } from '@/pages/OnboardingPage';
import { ProductPage } from '@/pages/ProductPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { ResetPasswordPage } from '@/pages/ResetPasswordPage';
import { RouteErrorPage } from '@/pages/RouteErrorPage';
import { ShoppingPage } from '@/pages/ShoppingPage';
import { AppLayout } from './AppLayout';
import { GuestOnly, RequireAuth, RequireHousehold, RequireNoHousehold } from './guards';

export const router = createBrowserRouter([
  {
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <GuestOnly />,
        children: [
          { path: 'login', element: <LoginPage /> },
          { path: 'register', element: <RegisterPage /> },
          { path: 'forgot-password', element: <ForgotPasswordPage /> },
        ],
      },
      // Outside the guards: the link in the email signs the user in.
      { path: 'reset-password', element: <ResetPasswordPage /> },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <RequireNoHousehold />,
            children: [{ path: 'onboarding', element: <OnboardingPage /> }],
          },
          {
            element: <RequireHousehold />,
            children: [
              {
                element: <AppLayout />,
                children: [
                  {
                    // Keeps the navigation visible when a single page crashes.
                    errorElement: <RouteErrorPage />,
                    children: [
                      { index: true, element: <DashboardPage /> },
                      { path: 'inventory', element: <InventoryPage /> },
                      { path: 'inventory/:productId', element: <ProductPage /> },
                      { path: 'shopping', element: <ShoppingPage /> },
                      { path: 'assistant', element: <AssistantPage /> },
                      { path: 'household', element: <HouseholdPage /> },
                      { path: '*', element: <NotFoundPage /> },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
]);
