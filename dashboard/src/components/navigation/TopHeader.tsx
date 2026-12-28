import { LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { BrandMark } from '@/components/common/BrandMark';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ROLE_DEFINITIONS } from '@/constants/roles';
import type { Session } from '@/types';

interface TopHeaderProps {
  session: Session;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  onSignOut: () => void;
}

export function TopHeader({
  session,
  sidebarCollapsed,
  onToggleSidebar,
  onSignOut,
}: TopHeaderProps) {
  const roleLabel = ROLE_DEFINITIONS[session.role].label;
  const ToggleIcon = sidebarCollapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b border-border bg-surface px-4 sm:px-6">
      {/* Phones: compact brand. Tablet/desktop: sidebar toggle. */}
      <BrandMark className="md:hidden" />
      <IconButton
        onClick={onToggleSidebar}
        aria-label={sidebarCollapsed ? 'Expand navigation' : 'Collapse navigation'}
        aria-expanded={!sidebarCollapsed}
        icon={<ToggleIcon aria-hidden="true" className="size-5" />}
        className="hidden md:inline-flex"
      />

      <div className="ml-auto flex min-w-0 items-center gap-2 sm:gap-3">
        <div className="hidden min-w-0 text-right sm:block">
          <p className="truncate text-sm leading-tight font-semibold text-fg">
            {session.displayName}
          </p>
          <p className="text-xs text-fg-muted">{roleLabel}</p>
        </div>
        <StatusBadge tone="info" className="sm:hidden">
          {roleLabel}
        </StatusBadge>
        <Button
          variant="ghost"
          onClick={onSignOut}
          aria-label="Sign out"
          leftIcon={<LogOut aria-hidden="true" className="size-4" />}
          className="px-3"
        >
          <span className="hidden lg:inline">Sign out</span>
        </Button>
      </div>
    </header>
  );
}
