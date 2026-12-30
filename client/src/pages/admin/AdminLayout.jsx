import { NavLink, Outlet } from 'react-router-dom';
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
} from 'lucide-react';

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
      <div className="md:col-span-9 min-w-0">
        <Outlet />
      </div>
    </div>
  );
}
