import { PageHeader } from '@/components/common/PageHeader';
import { PhasePlaceholder } from '@/components/common/PhasePlaceholder';

const PLANNED_FEATURES = [
  'Authorised patient overview',
  'Simplified monitoring and device connectivity',
  'Last blood pressure reading and next scheduled measurement',
  'Due and overdue measurement reminders',
  'Manual blood pressure recording',
  'SOS notifications and alert acknowledgement',
  'Notification history',
  'Profile and account settings',
];

export function CaregiverOverviewPage() {
  return (
    <>
      <PageHeader
        title="Caregiver overview"
        description="Support the patients you are authorised to care for."
      />
      <PhasePlaceholder plannedFeatures={PLANNED_FEATURES} />
    </>
  );
}
