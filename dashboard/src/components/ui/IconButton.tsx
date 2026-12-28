import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/utils/cn';
import type { ButtonVariant } from './Button';

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Required accessible name since there is no visible text label. */
  'aria-label': string;
  icon: ReactNode;
  variant?: ButtonVariant;
  size?: 'md' | 'lg';
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-white hover:bg-primary-hover',
  secondary: 'border border-input-border bg-surface text-fg hover:bg-background',
  ghost: 'text-fg-muted hover:bg-background hover:text-fg',
  critical: 'bg-critical text-white hover:bg-critical-hover',
};

const SIZE_CLASSES: Record<'md' | 'lg', string> = {
  md: 'size-11',
  lg: 'size-14',
};

export function IconButton({
  icon,
  variant = 'ghost',
  size = 'md',
  type = 'button',
  className,
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-control transition-colors disabled:cursor-not-allowed disabled:opacity-50',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
      {...props}
    >
      {icon}
    </button>
  );
}
