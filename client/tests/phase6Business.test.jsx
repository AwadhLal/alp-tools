import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@/locales/i18n';
import { AppRoutes } from '@/App';
import { useAuthStore } from '@/stores/authStore';
import {
  calculateGst,
  calculateProfit,
  calculateInvoiceTotals,
  generateVCard,
} from '@/utils/toolEngines/businessEngines';

describe('Phase 6 Business Engines', () => {
  it('calculates exclusive and inclusive GST with CGST/SGST and IGST', () => {
    const excl = calculateGst({ amount: 1000, ratePct: 18, mode: 'exclusive', taxType: 'cgst_sgst' });
    expect(excl.gstAmount).toBe(180);
    expect(excl.cgst).toBe(90);
    expect(excl.sgst).toBe(90);
    expect(excl.totalAmount).toBe(1180);

    const incl = calculateGst({ amount: 1180, ratePct: 18, mode: 'inclusive', taxType: 'igst' });
    expect(incl.baseAmount).toBe(1000);
    expect(incl.igst).toBe(180);
  });

  it('calculates profit, margin, and markup accurately', () => {
    const res = calculateProfit({ costPrice: 400, sellingPrice: 600, expenses: 100 });
    expect(res.totalCost).toBe(500);
    expect(res.profit).toBe(100);
    expect(res.markupPct).toBe(20);
    expect(res.marginPct).toBe(16.67);
  });

  it('calculates invoice totals and generates valid vCard', () => {
    const inv = calculateInvoiceTotals([{ quantity: 2, unitPrice: 500, taxRate: 18 }], 100);
    expect(inv.subtotal).toBe(1000);
    expect(inv.taxTotal).toBe(180);
    expect(inv.grandTotal).toBe(1080);

    const vcard = generateVCard({ name: 'Awadh Lal', organization: 'ALP Tools' });
    expect(vcard).toContain('BEGIN:VCARD');
    expect(vcard).toContain('FN:Awadh Lal');
  });
});

describe('Phase 6 Business Workspace Route Protection', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession();
  });

  it('redirects unauthenticated users from /business to /login', () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter initialEntries={['/business']}>
          <AppRoutes />
        </MemoryRouter>
      </QueryClientProvider>
    );
    expect(screen.getByRole('heading', { name: /Sign in to ALP Tools/i })).toBeInTheDocument();
  });
});
