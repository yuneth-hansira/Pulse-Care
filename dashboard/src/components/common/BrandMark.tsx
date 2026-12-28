import { HeartPulse } from 'lucide-react';
import { cn } from '@/utils/cn';

interface BrandMarkProps {
  /** Hide the text label (e.g. in a collapsed sidebar); it stays available to screen readers. */
  compact?: boolean;
  subtitle?: string;
  className?: string;
}

export function BrandMark({ compact = false, subtitle, className }: BrandMarkProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-primary text-white shadow-card">
        <HeartPulse aria-hidden="true" className="size-5" />
      </span>
      <span className={cn('min-w-0 leading-tight', compact && 'sr-only')}>
        <span className="block text-base font-semibold tracking-tight text-fg sm:text-lg">
          Pulse Care
        </span>
        {subtitle ? <span className="block text-xs text-fg-muted">{subtitle}</span> : null}
      </span>
    </span>
  );
}
