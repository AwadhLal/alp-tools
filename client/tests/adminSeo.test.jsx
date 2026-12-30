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

describe('Phase 4 Admin RBAC & SEO', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession();
  });

  it('redirects non-admin USER from /admin to /403', () => {
    useAuthStore.getState().setSession({
      user: { id: 'u1', name: 'Normal User', role: 'USER' },
      accessToken: 'tok',
    });
    renderAt('/admin');
    expect(screen.getByRole('heading', { name: /Access Forbidden/i })).toBeInTheDocument();
  });

  it('renders /admin console for ADMIN role and sets noindex meta', async () => {
    useAuthStore.getState().setSession({
      user: { id: 'a1', name: 'Admin User', role: 'ADMIN' },
      accessToken: 'tok',
    });
    renderAt('/admin');
    expect(await screen.findByText(/Admin Console/i)).toBeInTheDocument();
    expect(await screen.findByText(/Mandatory Administrator MFA Required/i)).toBeInTheDocument();
    const robots = document.querySelector('meta[name="robots"]');
    expect(robots?.getAttribute('content')).toBe('noindex, nofollow');
  });

  it('sets index, follow and SoftwareApplication JSON-LD on active tool pages', () => {
    renderAt('/tools/pdf/merge-pdf');
    const robots = document.querySelector('meta[name="robots"]');
    expect(robots?.getAttribute('content')).toBe('index, follow');
    const ld = document.getElementById('alp-ld-json');
    expect(ld?.textContent).toContain('SoftwareApplication');
    expect(ld?.textContent).toContain('Merge PDF');
  });
});
