import { NavLink } from 'react-router';
import { BrandMark } from '@/components/common/BrandMark';
import type { NavigationItem } from '@/constants/navigation';
import { cn } from '@/utils/cn';

interface SidebarProps {
  items: NavigationItem[];
  collapsed: boolean;
}

/**
 * Persistent side navigation for tablet and desktop (hidden below the `md` breakpoint,
 * where BottomNav is used instead). Can be collapsed to an icon rail.
 */
export function Sidebar({ items, collapsed }: SidebarProps) {
  return (
    <aside
      className={cn(
        'sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-border bg-surface transition-[width] duration-200 md:flex',
        collapsed ? 'w-20' : 'w-64',
      )}
    >
      <div className={cn('flex h-16 items-center', collapsed ? 'justify-center' : 'px-5')}>
        <BrandMark compact={collapsed} />
      </div>

      <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {items.map(({ label, path, icon: Icon }) => (
            <li key={path}>
              <NavLink
                to={path}
                end
                title={collapsed ? label : undefined}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-12 items-center gap-3 rounded-control px-3 font-medium transition-colors',
                    collapsed && 'justify-center',
                    isActive
                      ? 'bg-primary-soft text-primary'
                      : 'text-fg-muted hover:bg-background hover:text-fg',
                  )
                }
              >
                <Icon aria-hidden="true" className="size-5 shrink-0" />
                <span className={cn(collapsed && 'sr-only')}>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
