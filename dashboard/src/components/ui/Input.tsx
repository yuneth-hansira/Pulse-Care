import type { InputHTMLAttributes, Ref } from 'react';
import { cn } from '@/utils/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  ref?: Ref<HTMLInputElement>;
  invalid?: boolean;
}

export function Input({ invalid = false, className, ...props }: InputProps) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={cn(
        'min-h-11 w-full rounded-control border bg-surface px-3.5 py-2.5 text-base text-fg transition-colors placeholder:text-fg-muted/80 disabled:cursor-not-allowed disabled:bg-background disabled:opacity-60',
        invalid
          ? 'border-critical focus-visible:outline-critical'
          : 'border-input-border hover:border-fg-muted',
        className,
      )}
      {...props}
    />
  );
}
