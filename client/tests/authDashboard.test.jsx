import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@/locales/i18n';
import { AppRoutes } from '@/App';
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

  it('renders /dashboard overview when user is authenticated', () => {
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
    expect(screen.getByRole('heading', { name: /Welcome, Awadh Lal/i })).toBeInTheDocument();
  });

  it('renders /register form with terms acceptance', () => {
    renderAt('/register');
    expect(
      screen.getByRole('heading', { name: /Create your ALP Tools account/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Create Account/i })).toBeInTheDocument();
  });
});
