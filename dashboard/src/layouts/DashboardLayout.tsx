import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router';
import { DevelopmentBanner } from '@/components/common/DevelopmentBanner';
import { OfflineBanner } from '@/components/common/OfflineBanner';
import { BottomNav } from '@/components/navigation/BottomNav';
import { Sidebar } from '@/components/navigation/Sidebar';
import { TopHeader } from '@/components/navigation/TopHeader';
import { NAVIGATION_BY_ROLE } from '@/constants/navigation';
import { ROUTES } from '@/constants/routes';
import { useSession } from '@/features/auth/hooks/useSession';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';

/** Start collapsed on tablets (< 1024px) and expanded on desktops. */
function getInitialSidebarCollapsed(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return !window.matchMedia('(min-width: 1024px)').matches;
}

/**
 * Shared shell for all four role dashboards:
 * - Desktop: persistent sidebar + top header.
 * - Tablet: collapsible sidebar (icon rail).
 * - Phone: compact header + bottom navigation.
 *
 * Must be rendered inside <RequireRole>, which guarantees a session exists.
 */
export function DashboardLayout() {
  const { session, signOut } = useSession();
  const isOnline = useOnlineStatus();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(getInitialSidebarCollapsed);

  if (session === null) return null;

  const navigationItems = NAVIGATION_BY_ROLE[session.role];

  const handleSignOut = () => {
    signOut();
    void navigate(ROUTES.login, { replace: true });
  };

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-control focus:bg-surface focus:px-4 focus:py-2 focus:shadow-overlay"
      >
        Skip to main content
      </a>
      {session.isDevelopmentSession ? <DevelopmentBanner /> : null}
      {!isOnline ? <OfflineBanner /> : null}

      <div className="flex flex-1">
        <Sidebar items={navigationItems} collapsed={sidebarCollapsed} />

        <div className="flex min-w-0 flex-1 flex-col">
          <TopHeader
            session={session}
            sidebarCollapsed={sidebarCollapsed}
            onToggleSidebar={() => setSidebarCollapsed((collapsed) => !collapsed)}
            onSignOut={handleSignOut}
          />
          {/* Extra bottom padding on phones keeps content clear of the bottom navigation. */}
          <main
            id="main-content"
            tabIndex={-1}
            className="flex-1 px-4 pt-6 pb-24 focus:outline-none sm:px-6 md:pb-10 lg:px-8"
          >
            <div className="mx-auto w-full max-w-7xl space-y-6">
              <Outlet />
            </div>
          </main>
        </div>
      </div>

      <BottomNav items={navigationItems} />
    </div>
  );
}
