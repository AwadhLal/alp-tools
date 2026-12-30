import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@/locales/i18n';
import { AppRoutes } from '@/App';

function renderAt(path = '/') {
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

describe('ALP Tools Phase 1 Frontend', () => {
  it('renders the hero heading and all 7 tool categories on homepage', () => {
    renderAt('/');
    expect(
      screen.getByRole('heading', { level: 1, name: /One Platform\. Every Digital Need\./i })
    ).toBeInTheDocument();
    expect(screen.getAllByText('PDF Tools').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Image Tools').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Student Tools').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Developer Tools').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Daily Utility Tools').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Business Tools').length).toBeGreaterThan(0);
    expect(screen.getAllByText('AI Tools').length).toBeGreaterThan(0);
  });

  it('renders 404 page for unknown routes and inactive tools', () => {
    renderAt('/tools/pdf/non-existent-tool');
    expect(screen.getByRole('heading', { name: /Page Not Found/i })).toBeInTheDocument();
  });

  it('renders category page for valid category', () => {
    renderAt('/tools/developer');
    expect(
      screen.getByRole('heading', { level: 1, name: /Developer Tools/i })
    ).toBeInTheDocument();
  });

  it('uses user-friendly availability messaging without internal config strings on public pages', () => {
    const { container: homeContainer } = renderAt('/');
    expect(homeContainer.textContent).not.toMatch(/Config required|GEMINI_API_KEY|MONGODB_URI/i);

    const { container: aiContainer } = renderAt('/tools/ai');
    expect(aiContainer.textContent).toMatch(/AI Resume Analyzer/i);
    expect(aiContainer.textContent).not.toMatch(/Configuration required|GEMINI_API_KEY/i);
  });
});
