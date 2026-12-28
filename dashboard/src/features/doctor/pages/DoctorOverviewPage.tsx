import { PageHeader } from '@/components/common/PageHeader';
import { PhasePlaceholder } from '@/components/common/PhasePlaceholder';

const PLANNED_FEATURES = [
  'Assigned patient overview with search and filters',
  'Heart rate trends and ECG event strip review',
  'Blood pressure history and measurement schedules',
  'Signal quality, motion artefacts and recording coverage',
  'Device connectivity and monitoring adherence',
  'SOS requests and alert management',
  'Clinical notes',
  'Authorised monitoring configuration',
];

export function DoctorOverviewPage() {
  return (
    <>
      <PageHeader
        title="Patients overview"
        description="Review assigned patients and recent monitoring activity."
      />
      <PhasePlaceholder plannedFeatures={PLANNED_FEATURES} />
    </>
  );
}
