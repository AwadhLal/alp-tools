import { describe, it, expect, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import i18n from '@/locales/i18n';
import { AppRoutes } from '@/App';
import { getFaqData } from '@/data/faqData';

function renderAt(path) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('Complete FAQ Page & Public Pages Audit', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('provides at least 35 accurate FAQs across all 7 categories and emits matching FAQPage JSON-LD', async () => {
    const { items, categories } = getFaqData('en');
    expect(categories).toHaveLength(7);
    expect(items.length).toBeGreaterThanOrEqual(35);

    renderAt('/faq');
    expect(
      await screen.findByRole('heading', { level: 1, name: /Frequently Asked Questions/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Showing 39 of 39 questions/i)).toBeInTheDocument();

    const ld = JSON.parse(document.getElementById('alp-ld-json')?.textContent || '{}');
    expect(ld['@type']).toBe('FAQPage');
    expect(ld.mainEntity).toHaveLength(items.length);
  });

  it('supports search, empty state reset, category filtering, and accordion toggles', async () => {
    renderAt('/faq');
    await screen.findByRole('heading', { level: 1, name: /Frequently Asked Questions/i });

    // Filter by category
    fireEvent.click(screen.getByRole('button', { name: /AI Tools \(5\)/i }));
    expect(screen.getByText(/Showing 5 of 39 questions/i)).toBeInTheDocument();

    // Accordion toggle
    const qBtn = screen.getByRole('button', { name: /How do AI tools work\?/i });
    expect(qBtn).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(qBtn);
    expect(qBtn).toHaveAttribute('aria-expanded', 'false');

    // Search for non-existent term -> empty state -> reset
    const searchInput = screen.getByRole('searchbox', {
      name: /Search frequently asked questions/i,
    });
    fireEvent.change(searchInput, { target: { value: 'zzzznonexistentterm' } });
    expect(screen.getByText(/No matching questions found/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Show All Questions/i }));
    expect(screen.getByText(/Showing 39 of 39 questions/i)).toBeInTheDocument();
  });

  it('renders /faq in Hindi cleanly when language switches', async () => {
    await i18n.changeLanguage('hi');
    renderAt('/faq');
    expect(
      await screen.findByRole('heading', { level: 1, name: /अक्सर पूछे जाने वाले प्रश्न/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/39 में से 39 प्रश्न दिख रहे हैं/i)).toBeInTheDocument();
  });

  it('renders PricingPage in Razorpay-safe non-live copy without broken fallback strings', async () => {
    renderAt('/pricing');
    expect(await screen.findByRole('heading', { level: 1, name: /Plans & Pricing/i })).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/when AI is enabled/i);
  });
});
