import { lazy, Suspense } from 'react';
import type { RouteObject } from 'react-router';
import { NotFoundPage } from '@/app/errors/NotFoundPage';
import { RouteErrorPage } from '@/app/errors/RouteErrorPage';
import { LoadingState } from '@/components/common/LoadingState';
import { ROUTES } from '@/constants/routes';
import { AdminOverviewPage } from '@/features/admin/pages/AdminOverviewPage';
import { RequireRole } from '@/features/auth/components/RequireRole';
import { RootRedirect } from '@/features/auth/components/RootRedirect';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { CaregiverOverviewPage } from '@/features/caregiver/pages/CaregiverOverviewPage';
import { DoctorOverviewPage } from '@/features/doctor/pages/DoctorOverviewPage';
import { PatientOverviewPage } from '@/features/patient/pages/PatientOverviewPage';
import { AuthLayout } from '@/layouts/AuthLayout';
import { DashboardLayout } from '@/layouts/DashboardLayout';

// Lazy-loaded and gated by `import.meta.env.DEV` so Vite omits the showcase from production bundles.
const DevUiShowcasePage = import.meta.env.DEV
  ? lazy(() => import('@/features/dev/pages/UiShowcasePage'))
  : null;

const devRoutes: RouteObject[] = DevUiShowcasePage
  ? [
      {
        path: ROUTES.devUi,
        element: (
          <Suspense
            fallback={
              <div className="flex min-h-dvh items-center justify-center p-6">
                <LoadingState label="Loading component preview..." />
              </div>
            }
          >
            <DevUiShowcasePage />
          </Suspense>
        ),
      },
    ]
  : [];

/**
 * Application route table.
 *
 * Exported as plain data so the same routes can be used by the browser router
 * (src/app/App.tsx) and by memory routers in tests.
 *
 * Each role dashboard is wrapped in <RequireRole> and shares <DashboardLayout>.
 * Future role pages are added as children, e.g. { path: 'notifications', element: ... }.
 */
export const routes: RouteObject[] = [
  {
    errorElement: <RouteErrorPage />,
    children: [
      { path: ROUTES.root, element: <RootRedirect /> },
      {
        element: <AuthLayout />,
        children: [{ path: ROUTES.login, element: <LoginPage /> }],
      },
      {
        path: ROUTES.patient,
        element: (
          <RequireRole role="patient">
            <DashboardLayout />
          </RequireRole>
        ),
        children: [{ index: true, element: <PatientOverviewPage /> }],
      },
      {
        path: ROUTES.doctor,
        element: (
          <RequireRole role="doctor">
            <DashboardLayout />
          </RequireRole>
        ),
        children: [{ index: true, element: <DoctorOverviewPage /> }],
      },
      {
        path: ROUTES.caregiver,
        element: (
          <RequireRole role="caregiver">
            <DashboardLayout />
          </RequireRole>
        ),
        children: [{ index: true, element: <CaregiverOverviewPage /> }],
      },
      {
        path: ROUTES.admin,
        element: (
          <RequireRole role="admin">
            <DashboardLayout />
          </RequireRole>
        ),
        children: [{ index: true, element: <AdminOverviewPage /> }],
      },
      ...devRoutes,
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
