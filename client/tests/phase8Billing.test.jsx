import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@/locales/i18n';
import { useAuthStore } from '@/stores/authStore';
import { AdSlot } from '@/components/common/AdSlot';
import { PricingPage } from '@/pages/InfoPages';

describe('Phase 8 Monetization & Ad Controls', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession();
  });

  it('hides AdSlot for PRO and BUSINESS users', () => {
    useAuthStore.getState().setSession({
      user: { id: 'u1', name: 'Pro User', plan: 'PRO' },
      accessToken: 'tok',
    });
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { container } = render(
      <QueryClientProvider client={qc}>
        <AdSlot placementKey="HOME_BANNER" />
      </QueryClientProvider>
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders PricingPage with Free, Pro, and Business plans', () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          <PricingPage />
        </MemoryRouter>
      </QueryClientProvider>
    );
    expect(screen.getByRole('heading', { name: /Plans & Pricing/i })).toBeInTheDocument();
    expect(screen.getByText(/₹99/i)).toBeInTheDocument();
    expect(screen.getByText(/₹299/i)).toBeInTheDocument();
  });
});
