import {
  ChevronRight,
  Component,
  HeartPulse,
  Settings,
  Stethoscope,
  UserRound,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { NotificationBanner } from '@/components/common/NotificationBanner';
import { ROLE_DEFINITIONS, USER_ROLES } from '@/constants/roles';
import { ROUTES } from '@/constants/routes';
import { MOCK_USERS } from '@/mocks/users';
import type { UserRole } from '@/types';
import { useSession } from '../hooks/useSession';

const ROLE_ICONS: Record<UserRole, LucideIcon> = {
  patient: HeartPulse,
  doctor: Stethoscope,
  caregiver: UserRound,
  admin: Settings,
};

export function LoginPage() {
  const { devRoleSwitcherEnabled, signInAsRole } = useSession();
  const navigate = useNavigate();

  const handleSelectRole = (role: UserRole) => {
    const next = signInAsRole(role);
    if (next) {
      void navigate(ROLE_DEFINITIONS[role].homePath, { replace: true });
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-fg">Sign in to Pulse Care</h1>
        <p className="text-sm text-fg-muted">
          Select a dashboard role to continue with synthetic monitoring data.
        </p>
      </div>

      {devRoleSwitcherEnabled ? (
        <section aria-labelledby="dev-role-heading" className="space-y-4">
          <NotificationBanner
            severity="warning"
            title="Development role selector"
            message="No credentials are collected. Real authentication will be enforced by the FastAPI backend."
          />

          <div className="space-y-2.5">
            <h2 id="dev-role-heading" className="text-sm font-semibold text-fg">
              Continue as
            </h2>
            <ul className="space-y-2.5">
              {USER_ROLES.map((role) => {
                const definition = ROLE_DEFINITIONS[role];
                const Icon = ROLE_ICONS[role];
                return (
                  <li key={role}>
                    <button
                      type="button"
                      onClick={() => handleSelectRole(role)}
                      className="group flex min-h-16 w-full items-center gap-3.5 rounded-control border border-border bg-surface p-3.5 text-left transition-colors hover:border-primary/50 hover:bg-primary-soft/60"
                    >
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                        <Icon aria-hidden="true" className="size-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline gap-x-2">
                          <span className="font-semibold text-fg">{definition.label}</span>
                          <span className="text-xs font-medium text-fg-muted">
                            {MOCK_USERS[role].fullName}
                          </span>
                        </span>
                        <span className="mt-0.5 block text-sm text-fg-muted">
                          {definition.description}
                        </span>
                      </span>
                      <ChevronRight
                        aria-hidden="true"
                        className="size-5 shrink-0 text-fg-muted transition-colors group-hover:text-primary"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Development-only preview link; stripped completely from production builds. */}
          {import.meta.env.DEV ? (
            <div className="border-t border-border pt-4 text-center">
              <Link
                to={ROUTES.devUi}
                className="inline-flex min-h-11 items-center gap-2 rounded-control px-3 text-sm font-medium text-primary hover:bg-primary-soft"
              >
                <Component aria-hidden="true" className="size-4" />
                <span>UI design system preview</span>
              </Link>
            </div>
          ) : null}
        </section>
      ) : (
        <NotificationBanner
          severity="info"
          title="Authentication not yet enabled"
          message="Sign-in is not available in this build. Authentication will be enabled when the backend is integrated."
        />
      )}
    </div>
  );
}
