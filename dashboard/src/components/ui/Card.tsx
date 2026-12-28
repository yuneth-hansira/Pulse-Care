import type { HTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

/** Rounded surface used to group related content. */
export function Card({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return (
    <section
      className={cn(
        'rounded-card border border-border bg-surface p-5 shadow-card sm:p-6',
        className,
      )}
      {...props}
    />
  );
}
