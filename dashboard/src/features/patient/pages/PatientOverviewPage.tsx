import { PageHeader } from '@/components/common/PageHeader';
import { PhasePlaceholder } from '@/components/common/PhasePlaceholder';
import { useSession } from '@/features/auth/hooks/useSession';

const PLANNED_FEATURES = [
  'Latest heart rate and history',
  'Wearable battery and connection status',
  'ECG signal quality and electrode contact warnings',
  'ECG recording and blood pressure history',
  'Activity information',
  'SOS assistance request and delivery status',
  'Notifications and caregiver authorisation',
  'Profile and account settings',
];

export function PatientOverviewPage() {
  const { session } = useSession();
  const firstName = session?.displayName.split(' ')[0] ?? 'there';

  return (
    <>
      <PageHeader title={`Hello, ${firstName}`} description="Your personal monitoring overview." />
      <PhasePlaceholder plannedFeatures={PLANNED_FEATURES} />
    </>
  );
}
