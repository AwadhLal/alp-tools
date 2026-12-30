import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Heart,
  History,
  User,
  Shield,
  Settings,
  Bell,
  CreditCard,
  Briefcase,
  BookOpen,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/favorites', label: 'Favorites', icon: Heart },
  { to: '/dashboard/history', label: 'History', icon: History },
  { to: '/business', label: 'Business Workspace', icon: Briefcase },
  { to: '/tools/student/study-planner', label: 'Study Planner', icon: BookOpen },
  { to: '/dashboard/subscription', label: 'Subscription', icon: CreditCard },
  { to: '/dashboard/notifications', label: 'Notifications', icon: Bell },
  { to: '/dashboard/profile', label: 'Profile & Data', icon: User },
  { to: '/dashboard/security', label: 'Security & Sessions', icon: Shield },
  { to: '/dashboard/settings', label: 'Preferences', icon: Settings },
];

export function DashboardLayout() {
  return (
    <div className="container py-8 grid grid-cols-1 md:grid-cols-12 gap-8">
      <aside className="md:col-span-3">
        <nav aria-label="Dashboard navigation" className="space-y-1">
          {NAV_ITEMS.map((item) => {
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
