import { Link, Outlet, useLocation } from 'react-router-dom';
import { Wrench } from 'lucide-react';
import { usePublicSettings } from '@/hooks/usePublicSettings';
import { useAuthStore } from '@/stores/authStore';
import { AnnouncementBanner } from '@/components/common/AnnouncementBanner';
import { MaintenancePage } from '@/pages/ErrorPages';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

const MAINTENANCE_BYPASS_EXACT = new Set([
  '/login',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
  '/dashboard/security',
  '/status',
  '/maintenance',
]);

function isMaintenanceBypassRoute(pathname) {
  if (MAINTENANCE_BYPASS_EXACT.has(pathname)) return true;
  return pathname.startsWith('/admin') || pathname.startsWith('/auth/');
}

export function MainLayout() {
  const settings = usePublicSettings();
  const user = useAuthStore((s) => s.user);
  const { pathname } = useLocation();

  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';
  const maintenanceBlocked = Boolean(
    settings.maintenanceMode && !isAdmin && !isMaintenanceBypassRoute(pathname)
  );

  return (
    <div className="min-h-screen flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <AnnouncementBanner />
      <Navbar />
      {settings.maintenanceMode && isAdmin && (
        <div
          role="status"
          data-testid="admin-maintenance-notice"
          className="border-b bg-amber-500/15 text-amber-900 dark:text-amber-200 px-4 py-1.5 text-xs"
        >
          <div className="container flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Maintenance Mode is active — non-admin public routes are showing the maintenance screen.
            </span>
            <Link to="/admin/settings" className="font-semibold underline hover:no-underline">
              Manage Settings
            </Link>
          </div>
        </div>
      )}
      <main id="main-content" className="flex-1">
        {maintenanceBlocked ? (
          <MaintenancePage supportEmail={settings.supportEmail} />
        ) : (
          <Outlet />
        )}
      </main>
      <Footer />
    </div>
  );
}
