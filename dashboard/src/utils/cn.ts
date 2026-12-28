/**
 * Joins CSS class names, skipping falsy values.
 *
 * @example cn('rounded-card', isActive && 'bg-primary-soft') // "rounded-card bg-primary-soft"
 */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}
