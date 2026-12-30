import { NavLink, Outlet } from 'react-router-dom';
import {
  Briefcase,
  Users,
  FileText,
  FileCheck,
  Wallet,
  BookOpen,
  BarChart3,
} from 'lucide-react';

const BUSINESS_NAV = [
  { to: '/business', label: 'Overview', icon: Briefcase, end: true },
  { to: '/business/customers', label: 'Customers', icon: Users },
  { to: '/business/invoices', label: 'Invoices', icon: FileText },
  { to: '/business/quotations', label: 'Quotations', icon: FileCheck },
  { to: '/business/expenses', label: 'Expenses', icon: Wallet },
  { to: '/business/ledger', label: 'Udhaar Ledger', icon: BookOpen },
  { to: '/business/reports', label: 'Reports', icon: BarChart3 },
];

export function BusinessLayout() {
  return (
    <div className="container py-8 grid grid-cols-1 md:grid-cols-12 gap-8">
      <aside className="md:col-span-3">
        <div className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Business Workspace
        </div>
        <nav aria-label="Business navigation" className="space-y-1">
          {BUSINESS_NAV.map((item) => {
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
