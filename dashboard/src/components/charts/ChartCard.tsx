import type { ReactNode } from 'react';
import { EmptyState } from '@/components/common/EmptyState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/utils/cn';

export interface ChartCardProps {
  title: string;
  description?: string;
  /** Accessible summary read by screen readers (plain facts, no clinical conclusions). */
  accessibleSummary: string;
  /** Optional subtle note shown below the chart (e.g. missing-data gap explanation). */
  footnote?: string;
  loading?: boolean;
  isEmpty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  headerAction?: ReactNode;
  heightClassName?: string;
  className?: string;
  children: ReactNode;
}

export function ChartCard({
  title,
  description,
  accessibleSummary,
  footnote,
  loading = false,
  isEmpty = false,
  emptyTitle = 'No readings recorded',
  emptyDescription = 'Measurements will appear here once data is received.',
  headerAction,
  heightClassName = 'h-64',
  className,
  children,
}: ChartCardProps) {
  return (
    <Card className={cn('min-w-0', className)}>
      <CardHeader>
        <div className="space-y-0.5">
          <CardTitle>{title}</CardTitle>
          {description ? <CardDescription>{description}</CardDescription> : null}
        </div>
        {headerAction ? <div className="shrink-0">{headerAction}</div> : null}
      </CardHeader>

      <CardContent>
        {loading ? (
          <div role="status" aria-label={`Loading ${title}`} className="space-y-3">
            <Skeleton className={cn('w-full', heightClassName)} />
          </div>
        ) : isEmpty ? (
          <EmptyState title={emptyTitle} description={emptyDescription} className="border-0 py-8" />
        ) : (
          <div className="space-y-3">
            <p className="sr-only">{accessibleSummary}</p>
            <div
              role="img"
              aria-label={accessibleSummary}
              className={cn('w-full min-w-0', heightClassName)}
            >
              {children}
            </div>
            {footnote ? <p className="text-xs text-fg-muted">{footnote}</p> : null}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
