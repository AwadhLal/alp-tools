import { useEffect } from 'react';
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
import { BlogListPage, BlogDetailPage } from '@/pages/BlogPages';
import {
  AboutPage,
  ContactPage,
  PricingPage,
  StatusPage,
  LegalPage,
} from '@/pages/InfoPages';
import {
  PrivacyPolicyPage,
  TermsPage,
  RefundPolicyPage,
  CookiePolicyPage,
  DisclaimerPage,
  AccessibilityPage,
} from '@/pages/LegalPages';
import {
  LoginPage,
  RegisterPage,
  VerifyEmailPage,
  ForgotPasswordPage,
  ResetPasswordPage,
  OAuthCallbackPage,
} from '@/pages/auth/AuthPages';
import { DashboardLayout } from '@/pages/dashboard/DashboardLayout';
import {
  DashboardOverviewPage,
  DashboardFavoritesPage,
  DashboardHistoryPage,
  DashboardProfilePage,
  DashboardSecurityPage,
  DashboardSettingsPage,
  DashboardSubscriptionPage,
  DashboardNotificationsPage,
} from '@/pages/dashboard/DashboardPages';
import { AdminLayout } from '@/pages/admin/AdminLayout';
import {
  AdminOverviewPage,
  AdminAnalyticsPage,
  AdminUsersPage,
  AdminToolsPage,
  AdminBlogPage,
  AdminFeedbackPage,
  AdminSettingsPage,
  AdminAuditLogsPage,
  AdminSystemHealthPage,
  AdminPaymentsPage,
  AdminAdvertisementsPage,
} from '@/pages/admin/AdminPages';
import { BusinessLayout } from '@/pages/business/BusinessLayout';
import {
  BusinessOverviewPage,
  BusinessCustomersPage,
  BusinessInvoicesPage,
  BusinessQuotationsPage,
  BusinessExpensesPage,
  BusinessLedgerPage,
  BusinessReportsPage,
} from '@/pages/business/BusinessPages';
import {
  NotFoundPage,
  ForbiddenPage,
  ServerErrorPage,
  MaintenancePage,
  OfflinePage,
} from '@/pages/ErrorPages';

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
