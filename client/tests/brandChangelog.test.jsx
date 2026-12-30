import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@/locales/i18n';
import { AppRoutes } from '@/App';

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

describe('Official Launch Branding, Footer, About Us & Changelog', () => {
  it('renders fixed launch date, version, founder attribution, Changelog link, and configured founder socials in Footer', () => {
    renderAt('/');
    expect(screen.getAllByText(/December 31, 2026/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Version 1\.0\.0/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Awadh Lal/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Made with/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Changelog/i })).toHaveAttribute('href', '/changelog');

    // Configured founder links appear; unconfigured founder Facebook & empty official section stay hidden
    expect(screen.getByRole('link', { name: /Awadh Lal GitHub/i })).toHaveAttribute(
      'href',
      'https://github.com/awadhlal'
    );
    expect(screen.queryByRole('link', { name: /Awadh Lal Facebook/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/^Official ALP Tools$/i)).not.toBeInTheDocument();
  });

  it('renders enhanced About Us page with mission, founder links, and 7 categories', () => {
    renderAt('/about');
    expect(screen.getByRole('heading', { level: 1, name: /About ALP Tools/i })).toBeInTheDocument();
    expect(screen.getByText(/Our Mission/i)).toBeInTheDocument();
    expect(screen.getByText(/Our Vision/i)).toBeInTheDocument();
    expect(screen.getByText(/Seven Tool Categories/i)).toBeInTheDocument();
  });

  it('renders /changelog route with Version 1.0.0 entry and availability notice', async () => {
    renderAt('/changelog');
    expect(await screen.findByRole('heading', { level: 1, name: /Changelog/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Initial Public Release/i })).toBeInTheDocument();
    expect(screen.getByText(/Initial-Release Limits & Availability Notice/i)).toBeInTheDocument();
  });
});
