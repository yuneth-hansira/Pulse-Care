import { NavLink } from 'react-router';
import type { NavigationItem } from '@/constants/navigation';
import { cn } from '@/utils/cn';

/** Bottom tab bar for phones (below the `md` breakpoint). */
export function BottomNav({ items }: { items: NavigationItem[] }) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="flex">
        {items.map(({ label, path, icon: Icon }) => (
          <li key={path} className="flex-1">
            <NavLink
              to={path}
              end
              className={({ isActive }) =>
                cn(
                  'flex min-h-16 flex-col items-center justify-center gap-1 px-2 text-xs font-medium',
                  isActive ? 'text-primary' : 'text-fg-muted hover:text-fg',
                )
              }
            >
              <Icon aria-hidden="true" className="size-6" />
              <span>{label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
