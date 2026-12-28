import { Outlet } from 'react-router';
import { BrandMark } from '@/components/common/BrandMark';
import { DevelopmentBanner } from '@/components/common/DevelopmentBanner';
import { Card } from '@/components/ui/Card';
import { env } from '@/config/env';

/** Centred, single-card layout for sign-in and other public pages. */
export function AuthLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      {env.enableDevRoleSwitcher ? <DevelopmentBanner /> : null}
      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-lg space-y-8">
          <div className="flex justify-center">
            <BrandMark />
          </div>
          <Card>
            <Outlet />
          </Card>
          <p className="text-center text-xs text-fg-muted">
            Pulse Care is a university research prototype and does not provide medical advice. In an
            emergency, contact your local emergency services.
          </p>
        </div>
      </main>
    </div>
  );
}
