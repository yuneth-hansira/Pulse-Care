import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';
import { Skeleton } from './Skeleton';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  cell: (row: T) => ReactNode;
  headerClassName?: string;
  cellClassName?: string;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
  caption?: string;
  loading?: boolean;
  emptyState?: ReactNode;
  onRowClick?: (row: T) => void;
  className?: string;
}

/**
 * Accessible, responsive data table. Wraps in a horizontal scroll region when narrow;
 * pair with `ResponsiveCardList` when a dedicated mobile card view is preferred.
 */
export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  caption,
  loading = false,
  emptyState,
  onRowClick,
  className,
}: DataTableProps<T>) {
  if (loading) {
    return (
      <div
        role="status"
        aria-label="Loading table data"
        className={cn('space-y-3 rounded-card border border-border bg-surface p-5', className)}
      >
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div
        className={cn('rounded-card border border-border bg-surface p-6 text-center', className)}
      >
        {emptyState ?? <p className="text-sm text-fg-muted">No records available.</p>}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'overflow-x-auto rounded-card border border-border bg-surface shadow-card',
        className,
      )}
    >
      <table className="w-full min-w-[540px] border-collapse text-left text-sm">
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead>
          <tr className="border-b border-border bg-surface-subtle text-xs font-semibold tracking-wide text-fg-muted uppercase">
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn(
                  'px-4 py-3.5',
                  column.align === 'right' && 'text-right',
                  column.headerClassName,
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row) => (
            <tr
              key={getRowKey(row)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn(
                'transition-colors',
                onRowClick ? 'cursor-pointer hover:bg-primary-soft/50' : 'hover:bg-surface-subtle',
              )}
            >
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={cn(
                    'px-4 py-3.5 text-fg',
                    column.align === 'right' && 'text-right',
                    column.cellClassName,
                  )}
                >
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
