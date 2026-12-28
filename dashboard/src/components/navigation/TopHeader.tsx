import { LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { BrandMark } from '@/components/common/BrandMark';
import { Button } from '@/components/ui/Button';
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
      <button
        type="button"
        onClick={onToggleSidebar}
        aria-label={sidebarCollapsed ? 'Expand navigation' : 'Collapse navigation'}
        aria-expanded={!sidebarCollapsed}
        className="hidden size-11 items-center justify-center rounded-control text-fg-muted hover:bg-background hover:text-fg md:flex"
      >
        <ToggleIcon aria-hidden="true" className="size-5" />
      </button>

      <div className="ml-auto flex items-center gap-2 sm:gap-4">
        <div className="hidden text-right sm:block">
          <p className="text-sm leading-tight font-semibold">{session.displayName}</p>
          <p className="text-xs text-fg-muted">{roleLabel}</p>
        </div>
        <Button variant="ghost" onClick={onSignOut} aria-label="Sign out" className="px-3">
          <LogOut aria-hidden="true" className="size-5" />
          <span className="hidden lg:inline">Sign out</span>
        </Button>
      </div>
    </header>
  );
}
