import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  BarChart3,
  Users,
  Wrench,
  FileText,
  MessageSquare,
  Settings,
  ShieldAlert,
  Activity,
  LayoutDashboard,
  CreditCard,
  Megaphone,
  Lock,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/tools', label: 'Tools Registry', icon: Wrench },
  { to: '/admin/payments', label: 'Payments & Plans', icon: CreditCard },
  { to: '/admin/advertisements', label: 'Advertisements', icon: Megaphone },
  { to: '/admin/blog', label: 'Blog Posts', icon: FileText },
  { to: '/admin/feedback', label: 'Feedback & Contact', icon: MessageSquare },
  { to: '/admin/settings', label: 'Site Settings', icon: Settings },
  { to: '/admin/audit-logs', label: 'Audit Logs', icon: ShieldAlert },
  { to: '/admin/system-health', label: 'System Health', icon: Activity },
];

export function AdminLayout() {
  const { user } = useAuthStore();

  return (
    <div className="container py-8 grid grid-cols-1 md:grid-cols-12 gap-8">
      <aside className="md:col-span-3">
        <div className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Admin Console
        </div>
        <nav aria-label="Admin navigation" className="space-y-1">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`
                }
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>
      <div className="md:col-span-9 min-w-0 space-y-6">
        {!user?.mfaEnabled && (
          <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
            <div className="flex items-start gap-2.5">
              <Lock className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold text-foreground">Mandatory Administrator MFA Required</p>
                <p className="text-xs text-muted-foreground">
                  Admin API endpoints require enrolled TOTP two-factor authentication before returning
                  or modifying administrative records.
                </p>
              </div>
            </div>
            <Link
              to="/dashboard/security"
              className="inline-flex shrink-0 items-center justify-center rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
            >
              Enroll TOTP MFA
            </Link>
          </div>
        )}
        <Outlet />
      </div>
    </div>
  );
}
