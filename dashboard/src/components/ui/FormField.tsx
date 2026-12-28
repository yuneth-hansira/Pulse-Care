import { type ReactNode, useId } from 'react';
import { cn } from '@/utils/cn';

export interface FormFieldControlProps {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
  invalid: boolean;
}

export interface FormFieldProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  /** Render prop receiving accessible wiring props, or plain ReactNode when wiring manually. */
  children: ReactNode | ((controlProps: FormFieldControlProps) => ReactNode);
}

/**
 * Accessible field wrapper that connects a visible `<label>`, optional hint text,
 * and validation error message via `aria-describedby` and `aria-invalid`.
 */
export function FormField({
  label,
  htmlFor,
  hint,
  error,
  required = false,
  className,
  children,
}: FormFieldProps) {
  const generatedId = useId();
  const id = htmlFor ?? generatedId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  const controlProps: FormFieldControlProps = {
    id,
    'aria-describedby': describedBy,
    'aria-invalid': error ? true : undefined,
    invalid: Boolean(error),
  };

  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={id} className="block text-sm font-medium text-fg">
        {label}
        {required ? (
          <span aria-hidden="true" className="ml-1 text-critical">
            *
          </span>
        ) : null}
      </label>

      {typeof children === 'function' ? children(controlProps) : children}

      {hint ? (
        <p id={hintId} className="text-sm text-fg-muted">
          {hint}
        </p>
      ) : null}

      {error ? (
        <p id={errorId} role="alert" className="text-sm font-medium text-critical">
          {error}
        </p>
      ) : null}
    </div>
  );
}
