import { describe, it, expect, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@/locales/i18n';
import { AppRoutes } from '@/App';
import { resolvePostLoginRoute } from '@/pages/auth/AuthPages';
import { useAuthStore } from '@/stores/authStore';

function renderAt(path) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('Phase 3 Auth & Dashboard Frontend', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession();
  });

  it('redirects unauthenticated users from /dashboard to /login', () => {
    renderAt('/dashboard');
    expect(
      screen.getByRole('heading', { name: /Sign in to ALP Tools/i })
    ).toBeInTheDocument();
  });

  it('renders /dashboard overview when user is authenticated', async () => {
    useAuthStore.getState().setSession({
      user: {
        id: 'u1',
        name: 'Awadh Lal',
        email: 'awadh@example.com',
        role: 'USER',
        plan: 'FREE',
        emailVerified: true,
      },
      accessToken: 'fake-in-memory-token',
    });

    renderAt('/dashboard');
    expect(await screen.findByRole('heading', { name: /Welcome, Awadh Lal/i })).toBeInTheDocument();
  });

  it('renders /register form with password visibility, strength meter, Google status, and terms', () => {
    renderAt('/register');
    expect(
      screen.getByRole('heading', { name: /Create your ALP Tools account/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Create Account/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sign up with Google/i })).toBeDisabled();

    const pwInput = screen.getByLabelText(/Password \(min 8 chars\)/i);
    fireEvent.change(pwInput, { target: { value: 'StrongPass#2026' } });
    expect(screen.getByText(/Strong/i)).toBeInTheDocument();

    const toggleBtns = screen.getAllByRole('button', { name: /Show password/i });
    fireEvent.click(toggleBtns[0]);
    expect(pwInput).toHaveAttribute('type', 'text');
  });

  it('computes role-based post-login routes accurately', () => {
    expect(resolvePostLoginRoute({ role: 'USER', mfaEnabled: false }, '/admin')).toBe('/dashboard');
    expect(resolvePostLoginRoute({ role: 'ADMIN', mfaEnabled: false })).toBe('/dashboard/security');
    expect(resolvePostLoginRoute({ role: 'ADMIN', mfaEnabled: true })).toBe('/admin');
    expect(resolvePostLoginRoute({ role: 'SUPER_ADMIN', mfaEnabled: true })).toBe('/admin');
  });
});
