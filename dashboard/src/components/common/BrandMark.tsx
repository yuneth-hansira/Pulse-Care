import { HeartPulse } from 'lucide-react';
import { cn } from '@/utils/cn';

interface BrandMarkProps {
  /** Hide the text label (e.g. in a collapsed sidebar); it stays available to screen readers. */
  compact?: boolean;
  className?: string;
}

export function BrandMark({ compact = false, className }: BrandMarkProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-primary text-white">
        <HeartPulse aria-hidden="true" className="size-5" />
      </span>
      <span className={cn('text-lg font-semibold tracking-tight', compact && 'sr-only')}>
        Pulse Care
      </span>
    </span>
  );
}
