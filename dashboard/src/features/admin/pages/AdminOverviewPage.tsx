import { PageHeader } from '@/components/common/PageHeader';
import { PhasePlaceholder } from '@/components/common/PhasePlaceholder';

const PLANNED_FEATURES = [
  'System overview',
  'User, role and account status management',
  'Device registration and assignment',
  'Patient–doctor and patient–caregiver associations',
  'Device connectivity and synchronisation failure monitoring',
  'Audit logs',
  'System configuration',
];

export function AdminOverviewPage() {
  return (
    <>
      <PageHeader
        title="System overview"
        description="Manage users, devices and associations. Clinical data is not shown to administrators."
      />
      <PhasePlaceholder plannedFeatures={PLANNED_FEATURES} />
    </>
  );
}
