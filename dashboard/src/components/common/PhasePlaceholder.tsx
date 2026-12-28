import { Construction } from 'lucide-react';
import { Card } from '@/components/ui/Card';

interface PhasePlaceholderProps {
  /** Capabilities planned for this page, taken from docs/requirements.md. */
  plannedFeatures: string[];
}

/**
 * Temporary content for dashboards that are not implemented yet.
 * Deliberately shows NO sample readings so placeholder values can never be
 * mistaken for real (or healthy) measurements.
 */
export function PhasePlaceholder({ plannedFeatures }: PhasePlaceholderProps) {
  return (
    <Card aria-labelledby="phase-placeholder-heading">
      <div className="flex items-start gap-4">
        <span className="hidden size-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary sm:flex">
          <Construction aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0 space-y-3">
          <h2 id="phase-placeholder-heading" className="text-lg font-semibold">
            Dashboard under construction
          </h2>
          <p className="text-fg-muted">
            This is a Phase 1 placeholder. No monitoring data is displayed yet. Planned
            capabilities:
          </p>
          <ul className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            {plannedFeatures.map((feature) => (
              <li key={feature} className="flex gap-2">
                <span
                  aria-hidden="true"
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-secondary"
                />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}
