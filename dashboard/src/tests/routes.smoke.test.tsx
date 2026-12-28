import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/constants/routes';
import type { UserRole } from '@/types';
import { renderRoute } from './renderRoute';

describe('route smoke tests', () => {
  it('renders the login page with all development roles', async () => {
    renderRoute(ROUTES.login);

    expect(
      await screen.findByRole('heading', { name: 'Sign in to Pulse Care' }),
    ).toBeInTheDocument();
    for (const label of ['Patient', 'Doctor', 'Caregiver', 'Administrator']) {
      expect(screen.getByRole('button', { name: new RegExp(`^${label}`) })).toBeInTheDocument();
    }
  });

  it('redirects unauthenticated users from a dashboard to the login page', async () => {
    const { router } = renderRoute(ROUTES.patient);

    expect(
      await screen.findByRole('heading', { name: 'Sign in to Pulse Care' }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(ROUTES.login);
  });

  it.each<[UserRole, string, string]>([
    ['patient', ROUTES.patient, 'Hello, Sunil'],
    ['doctor', ROUTES.doctor, 'Patients overview'],
    ['caregiver', ROUTES.caregiver, 'Caregiver overview'],
    ['admin', ROUTES.admin, 'System overview'],
  ])('renders the %s dashboard for a signed-in %s', async (role, path, heading) => {
    renderRoute(path, { signedInAs: role });

    expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
    expect(screen.getByText(/Synthetic data only/)).toBeInTheDocument();
  });

  it("redirects a user away from another role's dashboard", async () => {
    const { router } = renderRoute(ROUTES.admin, { signedInAs: 'doctor' });

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Patients overview' }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(ROUTES.doctor);
  });

  it('signs in with the development role selector and can sign out', async () => {
    const { router, user } = renderRoute(ROUTES.login);

    await user.click(await screen.findByRole('button', { name: /^Caregiver/ }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Caregiver overview' }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(ROUTES.caregiver);

    await user.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(
      await screen.findByRole('heading', { name: 'Sign in to Pulse Care' }),
    ).toBeInTheDocument();
  });

  it('shows a not-found page for unknown routes', async () => {
    renderRoute('/does-not-exist');

    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});
