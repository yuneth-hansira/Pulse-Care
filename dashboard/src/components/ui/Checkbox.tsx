import { type InputHTMLAttributes, type Ref, useId } from 'react';
import { cn } from '@/utils/cn';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  ref?: Ref<HTMLInputElement>;
  label: string;
  description?: string;
  invalid?: boolean;
}

export function Checkbox({
  id,
  label,
  description,
  invalid = false,
  disabled,
  className,
  ...props
}: CheckboxProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = description ? `${inputId}-desc` : undefined;

  return (
    <label
      htmlFor={inputId}
      className={cn(
        'flex min-h-11 cursor-pointer items-start gap-3 py-1 select-none',
        disabled && 'cursor-not-allowed opacity-60',
        className,
      )}
    >
      <input
        id={inputId}
        type="checkbox"
        disabled={disabled}
        aria-invalid={invalid || undefined}
        aria-describedby={descriptionId}
        className="mt-0.5 size-5 shrink-0 cursor-pointer rounded border border-input-border accent-primary disabled:cursor-not-allowed"
        {...props}
      />
      <span className="min-w-0 space-y-0.5">
        <span className="block text-sm font-medium text-fg sm:text-base">{label}</span>
        {description ? (
          <span id={descriptionId} className="block text-sm text-fg-muted">
            {description}
          </span>
        ) : null}
      </span>
    </label>
  );
}
