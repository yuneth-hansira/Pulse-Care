import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';
import { Skeleton } from './Skeleton';

export interface ResponsiveCardListProps<T> {
  items: T[];
  getItemKey: (item: T) => string;
  renderCard: (item: T) => ReactNode;
  ariaLabel?: string;
  loading?: boolean;
  emptyState?: ReactNode;
  columns?: 1 | 2 | 3;
  className?: string;
}

const GRID_CLASSES: Record<1 | 2 | 3, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
};

/**
 * Mobile-friendly stacked list of cards that adapts cleanly to multi-column grids.
 */
export function ResponsiveCardList<T>({
  items,
  getItemKey,
  renderCard,
  ariaLabel,
  loading = false,
  emptyState,
  columns = 2,
  className,
}: ResponsiveCardListProps<T>) {
  if (loading) {
    return (
      <div
        role="status"
        aria-label="Loading items"
        className={cn('grid gap-4', GRID_CLASSES[columns], className)}
      >
        <Skeleton className="h-32 w-full rounded-card" />
        <Skeleton className="h-32 w-full rounded-card" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div
        className={cn('rounded-card border border-border bg-surface p-6 text-center', className)}
      >
        {emptyState ?? <p className="text-sm text-fg-muted">No items to display.</p>}
      </div>
    );
  }

  return (
    <ul aria-label={ariaLabel} className={cn('grid gap-4', GRID_CLASSES[columns], className)}>
      {items.map((item) => (
        <li key={getItemKey(item)} className="min-w-0">
          {renderCard(item)}
        </li>
      ))}
    </ul>
  );
}
