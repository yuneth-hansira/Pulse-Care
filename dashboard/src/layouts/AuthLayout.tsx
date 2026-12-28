import { Outlet } from 'react-router';
import { BrandMark } from '@/components/common/BrandMark';
import { DevelopmentBanner } from '@/components/common/DevelopmentBanner';
import { OfflineBanner } from '@/components/common/OfflineBanner';
import { Card } from '@/components/ui/Card';
import { useSession } from '@/features/auth/hooks/useSession';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';

/** Centred, single-card layout for sign-in and other public pages. */
export function AuthLayout() {
  const { devRoleSwitcherEnabled } = useSession();
  const isOnline = useOnlineStatus();

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      {devRoleSwitcherEnabled ? <DevelopmentBanner /> : null}
      {!isOnline ? <OfflineBanner /> : null}
      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-lg space-y-6">
          <div className="flex justify-center">
            <BrandMark subtitle="Post-discharge cardiac monitoring" />
          </div>
          <Card className="p-5 sm:p-8">
            <Outlet />
          </Card>
          <p className="mx-auto max-w-md text-center text-xs leading-relaxed text-fg-muted">
            Pulse Care is a University of Peradeniya engineering research prototype and does not
            provide medical advice. In an emergency, contact your local emergency services.
          </p>
        </div>
      </main>
    </div>
  );
}
