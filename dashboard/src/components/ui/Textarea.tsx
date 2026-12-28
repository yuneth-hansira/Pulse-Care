import type { Ref, TextareaHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  ref?: Ref<HTMLTextAreaElement>;
  invalid?: boolean;
}

export function Textarea({ invalid = false, rows = 3, className, ...props }: TextareaProps) {
  return (
    <textarea
      rows={rows}
      aria-invalid={invalid || undefined}
      className={cn(
        'w-full rounded-control border bg-surface px-3.5 py-2.5 text-base text-fg transition-colors placeholder:text-fg-muted/80 disabled:cursor-not-allowed disabled:bg-background disabled:opacity-60',
        invalid
          ? 'border-critical focus-visible:outline-critical'
          : 'border-input-border hover:border-fg-muted',
        className,
      )}
      {...props}
    />
  );
}
