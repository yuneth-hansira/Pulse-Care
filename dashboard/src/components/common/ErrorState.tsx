import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';

export interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

export function ErrorState({
  title = 'Unable to load information',
  description = 'Please check your connection and try again.',
  onRetry,
  retryLabel = 'Try again',
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-card border border-critical/25 bg-surface px-6 py-10 text-center',
        className,
      )}
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-critical-soft text-critical">
        <AlertCircle aria-hidden="true" className="size-6" />
      </span>
      <div className="max-w-md space-y-1">
        <h3 className="text-base font-semibold text-fg">{title}</h3>
        <p className="text-sm text-fg-muted">{description}</p>
      </div>
      {onRetry ? (
        <Button
          variant="secondary"
          onClick={onRetry}
          leftIcon={<RefreshCw aria-hidden="true" className="size-4" />}
          className="mt-1"
        >
          {retryLabel}
        </Button>
      ) : null}
    </div>
  );
}
