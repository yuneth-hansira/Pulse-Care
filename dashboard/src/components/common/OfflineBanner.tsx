import { WifiOff } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface OfflineBannerProps {
  message?: string;
  className?: string;
}

/**
 * Shown when internet connectivity is unavailable. Reminds users that the wearable
 * continues local storage and local alerts independently of the web dashboard.
 */
export function OfflineBanner({
  message = 'You are offline. Live dashboard updates are paused, while the wearable continues recording locally.',
  className,
}: OfflineBannerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex items-center justify-center gap-2.5 border-b border-warning/30 bg-warning-soft px-4 py-2.5 text-sm font-medium text-fg',
        className,
      )}
    >
      <WifiOff aria-hidden="true" className="size-4 shrink-0 text-warning" />
      <span>{message}</span>
    </div>
  );
}
