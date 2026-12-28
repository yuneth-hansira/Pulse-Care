import { Loader2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/utils/cn';

export interface LoadingStateProps {
  label?: string;
  variant?: 'spinner' | 'skeleton';
  className?: string;
}

export function LoadingState({
  label = 'Loading information...',
  variant = 'spinner',
  className,
}: LoadingStateProps) {
  if (variant === 'skeleton') {
    return (
      <div
        role="status"
        aria-label={label}
        className={cn('space-y-3 rounded-card border border-border bg-surface p-5', className)}
      >
        <Skeleton className="h-5 w-1/3" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-24 w-full" />
        <span className="sr-only">{label}</span>
      </div>
    );
  }

  return (
    <div
      role="status"
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-card border border-border bg-surface px-6 py-10 text-center',
        className,
      )}
    >
      <Loader2 aria-hidden="true" className="size-6 animate-spin text-primary" />
      <p className="text-sm font-medium text-fg-muted">{label}</p>
    </div>
  );
}
