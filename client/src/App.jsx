import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { refreshAuthSession } from '@/services/apiClient';
import { SeoHead } from '@/components/common/SeoHead';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AdminRoute } from '@/components/auth/AdminRoute';
import { MainLayout } from '@/layouts/MainLayout';
import { HomePage } from '@/pages/HomePage';
import { ToolsPage } from '@/pages/ToolsPage';
import { CategoryPage } from '@/pages/CategoryPage';
import { ToolDetailPage } from '@/pages/ToolDetailPage';
import { SearchPage } from '@/pages/SearchPage';
import {
  AboutPage,
  ContactPage,
  PricingPage,
  StatusPage,
  LegalPage,
} from '@/pages/InfoPages';
import {
  LoginPage,
  RegisterPage,
  VerifyEmailPage,
  ForgotPasswordPage,
  ResetPasswordPage,
  OAuthCallbackPage,
} from '@/pages/auth/AuthPages';
import {
  NotFoundPage,
  ForbiddenPage,
  ServerErrorPage,
  MaintenancePage,
  OfflinePage,
} from '@/pages/ErrorPages';

const lazyNamed = (loader, exportName) =>
  lazy(() => loader().then((mod) => ({ default: mod[exportName] })));

const BlogListPage = lazyNamed(() => import('@/pages/BlogPages'), 'BlogListPage');
const BlogDetailPage = lazyNamed(() => import('@/pages/BlogPages'), 'BlogDetailPage');
const ChangelogPage = lazyNamed(() => import('@/pages/ChangelogPage'), 'ChangelogPage');
const PrivacyPolicyPage = lazyNamed(() => import('@/pages/LegalPages'), 'PrivacyPolicyPage');
const TermsPage = lazyNamed(() => import('@/pages/LegalPages'), 'TermsPage');
const RefundPolicyPage = lazyNamed(() => import('@/pages/LegalPages'), 'RefundPolicyPage');
const CookiePolicyPage = lazyNamed(() => import('@/pages/LegalPages'), 'CookiePolicyPage');
const DisclaimerPage = lazyNamed(() => import('@/pages/LegalPages'), 'DisclaimerPage');
const AccessibilityPage = lazyNamed(() => import('@/pages/LegalPages'), 'AccessibilityPage');

const DashboardLayout = lazyNamed(() => import('@/pages/dashboard/DashboardLayout'), 'DashboardLayout');
const DashboardOverviewPage = lazyNamed(() => import('@/pages/dashboard/DashboardPages'), 'DashboardOverviewPage');
const DashboardFavoritesPage = lazyNamed(() => import('@/pages/dashboard/DashboardPages'), 'DashboardFavoritesPage');
const DashboardHistoryPage = lazyNamed(() => import('@/pages/dashboard/DashboardPages'), 'DashboardHistoryPage');
const DashboardProfilePage = lazyNamed(() => import('@/pages/dashboard/DashboardPages'), 'DashboardProfilePage');
const DashboardSecurityPage = lazyNamed(() => import('@/pages/dashboard/DashboardPages'), 'DashboardSecurityPage');
const DashboardSettingsPage = lazyNamed(() => import('@/pages/dashboard/DashboardPages'), 'DashboardSettingsPage');
const DashboardSubscriptionPage = lazyNamed(() => import('@/pages/dashboard/DashboardPages'), 'DashboardSubscriptionPage');
const DashboardNotificationsPage = lazyNamed(() => import('@/pages/dashboard/DashboardPages'), 'DashboardNotificationsPage');

const AdminLayout = lazyNamed(() => import('@/pages/admin/AdminLayout'), 'AdminLayout');
const AdminOverviewPage = lazyNamed(() => import('@/pages/admin/AdminPages'), 'AdminOverviewPage');
const AdminAnalyticsPage = lazyNamed(() => import('@/pages/admin/AdminPages'), 'AdminAnalyticsPage');
const AdminUsersPage = lazyNamed(() => import('@/pages/admin/AdminPages'), 'AdminUsersPage');
const AdminToolsPage = lazyNamed(() => import('@/pages/admin/AdminPages'), 'AdminToolsPage');
const AdminBlogPage = lazyNamed(() => import('@/pages/admin/AdminPages'), 'AdminBlogPage');
const AdminFeedbackPage = lazyNamed(() => import('@/pages/admin/AdminPages'), 'AdminFeedbackPage');
const AdminSettingsPage = lazyNamed(() => import('@/pages/admin/AdminPages'), 'AdminSettingsPage');
const AdminAuditLogsPage = lazyNamed(() => import('@/pages/admin/AdminPages'), 'AdminAuditLogsPage');
const AdminSystemHealthPage = lazyNamed(() => import('@/pages/admin/AdminPages'), 'AdminSystemHealthPage');
const AdminPaymentsPage = lazyNamed(() => import('@/pages/admin/AdminPages'), 'AdminPaymentsPage');
const AdminAdvertisementsPage = lazyNamed(() => import('@/pages/admin/AdminPages'), 'AdminAdvertisementsPage');

const BusinessLayout = lazyNamed(() => import('@/pages/business/BusinessLayout'), 'BusinessLayout');
const BusinessOverviewPage = lazyNamed(() => import('@/pages/business/BusinessPages'), 'BusinessOverviewPage');
const BusinessCustomersPage = lazyNamed(() => import('@/pages/business/BusinessPages'), 'BusinessCustomersPage');
const BusinessInvoicesPage = lazyNamed(() => import('@/pages/business/BusinessPages'), 'BusinessInvoicesPage');
const BusinessQuotationsPage = lazyNamed(() => import('@/pages/business/BusinessPages'), 'BusinessQuotationsPage');
const BusinessExpensesPage = lazyNamed(() => import('@/pages/business/BusinessPages'), 'BusinessExpensesPage');
const BusinessLedgerPage = lazyNamed(() => import('@/pages/business/BusinessPages'), 'BusinessLedgerPage');
const BusinessReportsPage = lazyNamed(() => import('@/pages/business/BusinessPages'), 'BusinessReportsPage');

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export function AppRoutes() {
  return (
    <>
      <SeoHead />
      <Suspense
        fallback={
          <div className="container py-16 text-center text-sm text-muted-foreground">
            Loading page...
          </div>
        }
      >
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/tools" element={<ToolsPage />} />
          <Route path="/tools/:category" element={<CategoryPage />} />
          <Route path="/tools/:category/:slug" element={<ToolDetailPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/blog" element={<BlogListPage />} />
          <Route path="/blog/:slug" element={<BlogDetailPage />} />
          <Route path="/about" element={<AboutPage />} />
        <Route path="/changelog" element={<ChangelogPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/status" element={<StatusPage />} />
        <Route
          path="/faq"
          element={
            <LegalPage
              title="Frequently Asked Questions"
              summary="Client-side tools process data locally in your browser. Server-side and AI tools disclose remote processing before you submit any content."
            />
          }
        />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms-and-conditions" element={<TermsPage />} />
        <Route path="/cookie-policy" element={<CookiePolicyPage />} />
        <Route path="/refund-policy" element={<RefundPolicyPage />} />
        <Route path="/disclaimer" element={<DisclaimerPage />} />
        <Route path="/accessibility" element={<AccessibilityPage />} />

        {/* Auth routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/auth/callback" element={<OAuthCallbackPage />} />

        {/* Protected User Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardOverviewPage />} />
          <Route path="favorites" element={<DashboardFavoritesPage />} />
          <Route path="history" element={<DashboardHistoryPage />} />
          <Route path="subscription" element={<DashboardSubscriptionPage />} />
          <Route path="notifications" element={<DashboardNotificationsPage />} />
          <Route path="profile" element={<DashboardProfilePage />} />
          <Route path="security" element={<DashboardSecurityPage />} />
          <Route path="settings" element={<DashboardSettingsPage />} />
        </Route>

        {/* Protected Business Workspace */}
        <Route
          path="/business"
          element={
            <ProtectedRoute>
              <BusinessLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<BusinessOverviewPage />} />
          <Route path="customers" element={<BusinessCustomersPage />} />
          <Route path="invoices" element={<BusinessInvoicesPage />} />
          <Route path="quotations" element={<BusinessQuotationsPage />} />
          <Route path="expenses" element={<BusinessExpensesPage />} />
          <Route path="ledger" element={<BusinessLedgerPage />} />
          <Route path="reports" element={<BusinessReportsPage />} />
        </Route>

        {/* Protected Admin Dashboard */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<AdminOverviewPage />} />
          <Route path="analytics" element={<AdminAnalyticsPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="tools" element={<AdminToolsPage />} />
          <Route path="blog" element={<AdminBlogPage />} />
          <Route path="feedback" element={<AdminFeedbackPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
          <Route path="audit-logs" element={<AdminAuditLogsPage />} />
          <Route path="system-health" element={<AdminSystemHealthPage />} />
          <Route path="payments" element={<AdminPaymentsPage />} />
          <Route path="advertisements" element={<AdminAdvertisementsPage />} />
        </Route>

        <Route path="/403" element={<ForbiddenPage />} />
        <Route path="/500" element={<ServerErrorPage />} />
        <Route path="/maintenance" element={<MaintenancePage />} />
        <Route path="/offline" element={<OfflinePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
      </Suspense>
    </>
  );
}

export default function App() {
  useEffect(() => {
    refreshAuthSession();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppRoutes />
        <Toaster richColors position="bottom-right" />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
