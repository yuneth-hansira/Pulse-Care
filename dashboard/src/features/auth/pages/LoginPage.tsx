import {
  ChevronRight,
  HeartPulse,
  Settings,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useNavigate } from 'react-router';
import { env } from '@/config/env';
import { ROLE_DEFINITIONS, USER_ROLES } from '@/constants/roles';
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
  const { signInAsRole } = useSession();
  const navigate = useNavigate();

  const handleSelectRole = (role: UserRole) => {
    signInAsRole(role);
    void navigate(ROLE_DEFINITIONS[role].homePath, { replace: true });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Sign in to Pulse Care</h1>
        <p className="text-fg-muted">Post-discharge cardiac monitoring dashboard</p>
      </div>

      {env.enableDevRoleSwitcher ? (
        <section aria-labelledby="dev-role-heading" className="space-y-4">
          <div className="flex items-start gap-3 rounded-control border border-warning/30 bg-warning-soft p-4 text-sm">
            <ShieldCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-warning" />
            <p>
              <span className="font-semibold">Development mode.</span> Choose a role to explore the
              dashboards with synthetic data. No credentials are collected; real authentication will
              be provided by the backend.
            </p>
          </div>

          <h2 id="dev-role-heading" className="text-base font-semibold">
            Continue as
          </h2>
          <ul className="space-y-3">
            {USER_ROLES.map((role) => {
              const definition = ROLE_DEFINITIONS[role];
              const Icon = ROLE_ICONS[role];
              return (
                <li key={role}>
                  <button
                    type="button"
                    onClick={() => handleSelectRole(role)}
                    className="group flex min-h-16 w-full items-center gap-4 rounded-control border border-border bg-surface p-4 text-left transition-colors hover:border-primary hover:bg-primary-soft"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{definition.label}</span>
                      <span className="block text-sm text-fg-muted">
                        {MOCK_USERS[role].fullName} · {definition.description}
                      </span>
                    </span>
                    <ChevronRight
                      aria-hidden="true"
                      className="size-5 shrink-0 text-fg-muted group-hover:text-primary"
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ) : (
        <p className="rounded-control border border-border bg-background p-4 text-center text-fg-muted">
          Sign-in is not available in this build yet. Authentication will be added when the backend
          is integrated.
        </p>
      )}
    </div>
  );
}
