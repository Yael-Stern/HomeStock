import { NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router';
import { Brand } from '@/components/ui/Brand';
import { cx } from '@/components/ui/cx';
import { useHousehold } from '@/hooks/useHousehold';
import { navigationItems } from './navigation';

/** Words under the masthead from `lg` up, a bottom bar below it. One list for both. */
function Navigation() {
  return (
    <nav
      aria-label="ניווט ראשי"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-brand bg-surface pb-[env(safe-area-inset-bottom)] lg:static lg:border-t-0 lg:bg-transparent"
    >
      <ul className="flex lg:gap-10">
        {navigationItems.map(({ path, label, icon: Icon }) => (
          <li key={path} className="flex-1 lg:flex-none">
            <NavLink
              to={path}
              end={path === '/'}
              className={({ isActive }) =>
                cx(
                  'relative flex min-h-15 flex-col items-center justify-center gap-1 text-xs -outline-offset-2 transition-colors before:absolute before:inset-x-4 before:top-0 before:h-[3px] before:origin-center before:bg-brass before:transition-transform lg:min-h-11 lg:font-display lg:text-xl lg:before:inset-x-0 lg:before:top-auto lg:before:bottom-0',
                  isActive
                    ? 'font-semibold text-brand before:scale-x-100'
                    : 'text-muted before:scale-x-0 hover:text-ink hover:before:scale-x-50',
                )
              }
            >
              <Icon aria-hidden size={20} strokeWidth={1.6} className="lg:hidden" />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function AppLayout() {
  const { pathname } = useLocation();
  const { household } = useHousehold();
  return (
    <>
      <a
        href="#main"
        className="fixed start-4 top-4 z-20 -translate-y-20 bg-brand px-4 py-2 text-surface focus:translate-y-0"
      >
        דילוג לתוכן
      </a>
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <header className="flex items-center justify-between gap-6 border-b border-line py-4 lg:border-b-2 lg:border-brand lg:py-5">
          <Brand />
          <Navigation />
          <bdi className="min-w-0 truncate font-display text-lg text-muted lg:max-w-48">
            {household.name}
          </bdi>
        </header>
        <main id="main" tabIndex={-1} className="pt-9 pb-32 outline-none lg:pt-14 lg:pb-24">
          {/* The key replays the entrance on each screen. */}
          <div key={pathname} className="animate-rise">
            <Outlet />
          </div>
        </main>
      </div>
      <ScrollRestoration />
    </>
  );
}
