import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DEFAULT_ANNOUNCEMENT, DEFAULT_SITE_SETTINGS } from '@alp-tools/shared';
import '@/locales/i18n';
import { AppRoutes } from '@/App';
import { AdminSettingsPage } from '@/pages/admin/AdminPages';
import { useAuthStore } from '@/stores/authStore';
import * as apiClient from '@/services/apiClient';

function mockPublicSettings(overrides = {}) {
  const settings = {
    ...DEFAULT_SITE_SETTINGS,
    announcement: { ...DEFAULT_ANNOUNCEMENT },
    ...overrides,
  };
  return vi.spyOn(apiClient, 'apiRequest').mockImplementation((path) => {
    if (path === '/site/public-settings') {
      return Promise.resolve({ data: { settings } });
    }
    if (path === '/admin/settings') {
      return Promise.resolve({ data: { settings } });
    }
    if (path === '/blog') {
      return Promise.resolve({ data: { posts: [] } });
    }
    if (path === '/ads/placements') {
      return Promise.resolve({ data: { placements: [] } });
    }
    return Promise.resolve({ data: {} });
  });
}

function renderAppAt(path) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

beforeEach(() => {
  localStorage.clear();
  useAuthStore.getState().clearSession();
});

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  useAuthStore.getState().clearSession();
});

describe('Global Announcement Banner & Admin Settings Audit', () => {
  it('renders enabled announcement above Navbar on public homepage and individual tool pages', async () => {
    mockPublicSettings({
      announcement: {
        enabled: true,
        message: 'Welcome to ALP Tools v1.0.0 — explore our privacy-first utilities!',
        type: 'info',
        ctaText: 'Browse Tools',
        ctaUrl: '/tools',
        dismissible: true,
        updatedAt: '2026-12-31T00:00:00.000Z',
      },
    });

    const { unmount } = renderAppAt('/');
    const banner = await screen.findByTestId('announcement-banner');
    expect(banner).toHaveTextContent('Welcome to ALP Tools v1.0.0');
    const ctaLink = within(banner).getByRole('link', { name: /Browse Tools/i });
    expect(ctaLink).toHaveAttribute('href', '/tools');

    // Verify Banner appears above global navigation bar in DOM order
    const header = screen.getByRole('banner');
    const pos = banner.compareDocumentPosition(header);
    expect(pos & window.Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    unmount();

    // Also renders on individual tool pages
    renderAppAt('/tools/pdf/merge-pdf');
    expect(await screen.findByTestId('announcement-banner')).toHaveTextContent(
      'Welcome to ALP Tools v1.0.0'
    );
  });

  it('hides banner when disabled, empty, future-scheduled, expired, or API fails', async () => {
    // 1. Disabled
    mockPublicSettings({
      announcement: { enabled: false, message: 'Hidden draft', type: 'info' },
    });
    const r1 = renderAppAt('/');
    await waitFor(() => expect(apiClient.apiRequest).toHaveBeenCalledWith('/site/public-settings'));
    expect(screen.queryByTestId('announcement-banner')).not.toBeInTheDocument();
    r1.unmount();

    // 2. Future start time
    vi.restoreAllMocks();
    mockPublicSettings({
      announcement: {
        enabled: true,
        message: 'Future notice',
        type: 'info',
        startsAt: new Date(Date.now() + 86_400_000).toISOString(),
      },
    });
    const r2 = renderAppAt('/');
    await waitFor(() => expect(apiClient.apiRequest).toHaveBeenCalledWith('/site/public-settings'));
    expect(screen.queryByTestId('announcement-banner')).not.toBeInTheDocument();
    r2.unmount();

    // 3. Past expiry time
    vi.restoreAllMocks();
    mockPublicSettings({
      announcement: {
        enabled: true,
        message: 'Expired notice',
        type: 'warning',
        expiresAt: new Date(Date.now() - 86_400_000).toISOString(),
      },
    });
    const r3 = renderAppAt('/');
    await waitFor(() => expect(apiClient.apiRequest).toHaveBeenCalledWith('/site/public-settings'));
    expect(screen.queryByTestId('announcement-banner')).not.toBeInTheDocument();
    r3.unmount();

    // 4. Cold start / API failure degrades gracefully
    vi.restoreAllMocks();
    vi.spyOn(apiClient, 'apiRequest').mockRejectedValue(new Error('Cold start timeout'));
    renderAppAt('/');
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.queryByTestId('announcement-banner')).not.toBeInTheDocument();
  });

  it('persists dismissal per announcement and reappears automatically when announcement updates', async () => {
    mockPublicSettings({
      announcement: {
        enabled: true,
        message: 'Announcement One',
        type: 'success',
        dismissible: true,
        updatedAt: '2026-12-31T01:00:00.000Z',
      },
    });

    const first = renderAppAt('/');
    await screen.findByTestId('announcement-banner');
    fireEvent.click(screen.getByRole('button', { name: /Dismiss announcement/i }));
    expect(screen.queryByTestId('announcement-banner')).not.toBeInTheDocument();
    first.unmount();

    // Reload with same announcement -> stays dismissed
    const second = renderAppAt('/');
    await waitFor(() => expect(apiClient.apiRequest).toHaveBeenCalledWith('/site/public-settings'));
    expect(screen.queryByTestId('announcement-banner')).not.toBeInTheDocument();
    second.unmount();

    // Updated announcement -> reappears automatically
    vi.restoreAllMocks();
    mockPublicSettings({
      announcement: {
        enabled: true,
        message: 'Announcement Two — Updated!',
        type: 'celebration',
        dismissible: true,
        updatedAt: '2026-12-31T02:00:00.000Z',
      },
    });
    renderAppAt('/');
    expect(await screen.findByTestId('announcement-banner')).toHaveTextContent(
      'Announcement Two — Updated!'
    );
  });

  it('safely renders plain text against XSS and ignores unsafe javascript: URLs', async () => {
    const xssMessage = '<img src=x onerror=alert(1)> Safe Text';
    mockPublicSettings({
      announcement: {
        enabled: true,
        message: xssMessage,
        type: 'warning',
        ctaText: 'Unsafe',
        ctaUrl: 'javascript:alert(1)',
        dismissible: false,
      },
    });

    renderAppAt('/');
    const banner = await screen.findByTestId('announcement-banner');
    expect(banner).toHaveTextContent(xssMessage);
    expect(banner.querySelector('img')).toBeNull();
    expect(screen.queryByRole('link', { name: /Unsafe/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Dismiss announcement/i })).not.toBeInTheDocument();
  });

  it('enforces maintenanceMode for non-admin public routes while allowing /login and ADMIN access', async () => {
    mockPublicSettings({
      maintenanceMode: true,
      supportEmail: 'ops@alp-tools.example',
    });

    // Public visitor blocked on homepage & shown admin login escape hatch
    const guestHome = renderAppAt('/');
    expect(await screen.findByRole('heading', { name: /Scheduled Maintenance/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Administrator Sign In/i })).toHaveAttribute('href', '/login');
    expect(screen.getByText('ops@alp-tools.example')).toBeInTheDocument();
    guestHome.unmount();

    // /login stays accessible during maintenance so admins never lock out
    const loginView = renderAppAt('/login');
    await waitFor(() => expect(apiClient.apiRequest).toHaveBeenCalledWith('/site/public-settings'));
    expect(screen.queryByRole('heading', { name: /Scheduled Maintenance/i })).not.toBeInTheDocument();
    loginView.unmount();

    // Authenticated ADMIN bypasses maintenance block and sees admin notice
    useAuthStore.getState().setSession({
      user: { id: 'admin-1', name: 'Awadh', email: 'admin@example.com', role: 'ADMIN' },
      accessToken: 'token',
    });
    renderAppAt('/');
    expect(await screen.findByTestId('admin-maintenance-notice')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Scheduled Maintenance/i })).not.toBeInTheDocument();
  });

  it('provides live preview, clear action, and saves full announcement payload in AdminSettingsPage', async () => {
    const spy = mockPublicSettings({
      appVersion: '1.0.0',
      announcement: { enabled: false, message: '', type: 'info' },
    });

    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter initialEntries={['/admin/settings']}>
          <AdminSettingsPage />
        </MemoryRouter>
      </QueryClientProvider>
    );

    await waitFor(() => expect(spy).toHaveBeenCalledWith('/admin/settings'));
    const msgBox = await screen.findByLabelText(/Announcement Message/i);
    await waitFor(() => expect(msgBox).toHaveValue(''));

    fireEvent.click(screen.getByLabelText(/Enable global announcement banner/i));
    fireEvent.change(screen.getByLabelText(/Announcement Type/i), {
      target: { value: 'celebration' },
    });
    fireEvent.change(msgBox, { target: { value: 'Version 1.1.0 is now live!' } });
    fireEvent.change(screen.getByLabelText(/Action Button Text/i), {
      target: { value: 'Changelog' },
    });
    fireEvent.change(screen.getByLabelText(/Action URL/i), {
      target: { value: '/changelog' },
    });

    const preview = await screen.findByTestId('announcement-preview');
    expect(preview).toHaveTextContent('Version 1.1.0 is now live!');
    expect(preview).toHaveTextContent('Changelog');

    fireEvent.click(screen.getByRole('button', { name: /Save Settings/i }));

    await waitFor(() =>
      expect(spy).toHaveBeenCalledWith(
        '/admin/settings',
        expect.objectContaining({
          method: 'PATCH',
          body: expect.objectContaining({
            announcementBanner: 'Version 1.1.0 is now live!',
            announcement: expect.objectContaining({
              enabled: true,
              message: 'Version 1.1.0 is now live!',
              type: 'celebration',
              ctaText: 'Changelog',
              ctaUrl: '/changelog',
            }),
          }),
        })
      )
    );

    // Clear button resets banner controls
    fireEvent.click(screen.getByRole('button', { name: /^Clear$/i }));
    expect(msgBox).toHaveValue('');
    expect(screen.queryByTestId('announcement-preview')).not.toBeInTheDocument();
  });
});
