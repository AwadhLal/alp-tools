import { Link } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

function LegalShell({ title, effectiveDate = 'December 2026 (Draft)', draftNotice = true, children }) {
  return (
    <div className="container max-w-3xl py-12 space-y-8">
      <div className="space-y-2 border-b pb-6">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <p className="text-sm text-muted-foreground">Effective Date: {effectiveDate}</p>
      </div>

      {draftNotice && (
        <Card className="border-amber-500/40 bg-amber-500/5">
          <CardContent className="pt-4 flex items-start gap-3 text-sm">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold text-foreground">Draft Policy — Pending Owner &amp; Legal Review</p>
              <p className="text-muted-foreground">
                This policy accurately describes the current technical behavior of ALP Tools. Business
                contact details, jurisdiction, and final commercial commitments require owner and legal
                approval prior to public commercial launch.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-6 text-sm leading-relaxed text-foreground">{children}</div>
    </div>
  );
}

export function PrivacyPolicyPage() {
  return (
    <LegalShell title="Privacy Policy">
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">1. Information We Collect</h2>
        <p className="text-muted-foreground">
          When you create an account, we collect your name, email address, and encrypted password hash
          (or Google OAuth identifier if you choose Google sign-in). If you use the Business
          Workspace, we store the customers, invoices, quotations, expenses, and ledger entries you
          explicitly save.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">2. Browser-Side vs. Server-Side Processing</h2>
        <p className="text-muted-foreground">
          Client-side tools (including PDF merge/split/rotate/JPG conversion, image compression/resizing/cropping/OCR,
          calculators, and developer formatters) process your files and inputs locally in your web
          browser. Those files are not uploaded to our servers. Server-side tools—such as Compress
          PDF, Protect PDF, Unlock PDF, Background Remover (isolated document/image worker), Business
          Workspace persistence, account management, and AI tools when enabled—transmit only the
          required payload over HTTPS. Temporary processing job directories are automatically wiped
          immediately after completion, and PDF passwords are never logged or stored.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">3. AI Provider Processing</h2>
        <p className="text-muted-foreground">
          When AI tools are enabled and you explicitly consent before submission, only the text or
          document excerpt you submit is forwarded to the configured Gemini API backend. We do not
          send unrelated profile data or store raw AI prompts and responses in analytics.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">4. Cookies, Analytics &amp; Payment Providers</h2>
        <p className="text-muted-foreground">
          We use essential HttpOnly cookies for authenticated session refresh and local storage for
          theme and language preferences. Tool usage analytics record only tool identifiers, status,
          and duration—never raw inputs, documents, or generated passwords. When payment checkout is
          enabled, payments are processed by Razorpay; we never collect or store raw card numbers.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">5. Your Rights: Data Export &amp; Account Deletion</h2>
        <p className="text-muted-foreground">
          Authenticated users can export their account data in JSON format from{' '}
          <Link to="/dashboard/profile" className="text-primary hover:underline">
            Profile &amp; Data
          </Link>{' '}
          and permanently delete their account and associated records from{' '}
          <Link to="/dashboard/security" className="text-primary hover:underline">
            Security &amp; Sessions
          </Link>
          .
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">6. Contact</h2>
        <p className="text-muted-foreground">
          For privacy inquiries, please reach out via the{' '}
          <Link to="/contact" className="text-primary hover:underline">
            Contact page
          </Link>
          .
        </p>
      </section>
    </LegalShell>
  );
}

export function TermsPage() {
  return (
    <LegalShell title="Terms & Conditions">
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">1. Service Usage &amp; Account Responsibilities</h2>
        <p className="text-muted-foreground">
          By accessing ALP Tools, you agree to provide accurate registration information, safeguard
          your credentials, and notify us if you suspect unauthorized account access.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">2. Acceptable Use &amp; Prohibited Activities</h2>
        <p className="text-muted-foreground">
          You may not use ALP Tools to process unlawful content, attempt unauthorized access, bypass
          rate limits or quotas, probe infrastructure, or upload malicious payloads.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">3. User Content &amp; AI Limitations</h2>
        <p className="text-muted-foreground">
          You retain ownership of all files and business records you process or store. AI-generated
          outputs (when enabled) are informational drafts and may contain inaccuracies; you are
          responsible for reviewing outputs before reliance.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">4. Subscriptions, Availability &amp; Suspension</h2>
        <p className="text-muted-foreground">
          Paid subscription plans are subject to verified payment and published usage quotas. We may
          suspend accounts that violate these terms or abuse platform resources. Nothing in these
          terms excludes statutory consumer rights under applicable law.
        </p>
      </section>
    </LegalShell>
  );
}

export function RefundPolicyPage() {
  return (
    <LegalShell title="Refund Policy">
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">1. Subscription Billing &amp; Payment Processing</h2>
        <p className="text-muted-foreground">
          ALP Tools offers a Free tier and paid monthly subscription plans (Pro and Business). When
          paid checkout is enabled, payments are processed securely through Razorpay in INR. Paid
          subscriptions are activated only after server-side signature or webhook verification.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">2. Subscription Cancellation</h2>
        <p className="text-muted-foreground">
          You may cancel automatic renewal at any time from your{' '}
          <Link to="/dashboard/subscription" className="text-primary hover:underline">
            Subscription Dashboard
          </Link>
          . Cancellation stops future renewals while preserving access until the end of your current
          billing period.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">3. Duplicate, Incorrect &amp; Failed Payments</h2>
        <p className="text-muted-foreground">
          Failed payments do not activate paid plans. If you experience a duplicate charge, an
          incorrect billing amount, or a prolonged technical service failure preventing access to
          paid features, please submit a request with your order ID via the{' '}
          <Link to="/contact" className="text-primary hover:underline">
            Contact page
          </Link>
          .
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">4. Refund Eligibility &amp; Timelines [Pending Owner Approval]</h2>
        <p className="text-muted-foreground">
          Final commercial refund windows (e.g., discretionary cooling-off period) and processing
          timelines depend on owner approval and Razorpay settlement rules. Approved refunds are
          returned to the original payment method through Razorpay. Nothing in this policy limits
          mandatory consumer protection rights under applicable law.
        </p>
      </section>
    </LegalShell>
  );
}

export function CookiePolicyPage() {
  return (
    <LegalShell title="Cookie Policy">
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">1. Essential Cookies &amp; Local Storage</h2>
        <p className="text-muted-foreground">
          ALP Tools uses strictly necessary storage to operate core features:
        </p>
        <ul className="list-disc pl-5 text-muted-foreground space-y-1">
          <li><code>alp_refresh_token</code> (HttpOnly cookie): Maintains authenticated sessions securely.</li>
          <li><code>alp_oauth_state</code> (short-lived HttpOnly cookie): Protects Google OAuth PKCE redirects.</li>
          <li><code>alp-tools-theme</code> &amp; <code>alp-tools-lang</code> (localStorage): Stores your theme and English/Hindi language preference.</li>
          <li><code>alp-study-planner-tasks</code> (localStorage): Stores guest Study Planner tasks locally.</li>
        </ul>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">2. Optional Advertising Technologies</h2>
        <p className="text-muted-foreground">
          Approved advertising placements (Google AdSense, when enabled) are shown only on eligible
          free-tier pages and are automatically disabled for Pro and Business subscribers.
        </p>
      </section>
    </LegalShell>
  );
}

export function DisclaimerPage() {
  return (
    <LegalShell title="Disclaimer">
      <ul className="list-disc pl-5 text-muted-foreground space-y-2">
        <li>
          <strong>Financial &amp; GST Calculators:</strong> EMI, Discount, Profit, and GST
          calculations are estimates for informational use. Users must verify applicable tax slabs,
          lender fees, and statutory compliance independently.
        </li>
        <li>
          <strong>Academic Calculators:</strong> CGPA, Percentage, Marks, and Attendance calculators
          use configurable rules; always verify against your institution&apos;s official formula.
        </li>
        <li>
          <strong>OCR &amp; Document Processing:</strong> Automated OCR text extraction and PDF
          conversions depend on source quality and should be reviewed before official submission.
        </li>
        <li>
          <strong>Passport Photo Maker:</strong> Provides dimension and sheet formatting aids; no
          government or authority acceptance is guaranteed.
        </li>
        <li>
          <strong>AI Tools (when enabled):</strong> AI resume scores are heuristic estimates (not
          official ATS scores), and AI translations or drafts may contain errors.
        </li>
      </ul>
    </LegalShell>
  );
}

export function AccessibilityPage() {
  return (
    <LegalShell title="Accessibility Statement" draftNotice={false}>
      <p className="text-muted-foreground">
        ALP Tools targets WCAG 2.2 AA accessibility across desktop and mobile viewports. Key
        measures include semantic landmarks, skip-to-content navigation, keyboard-accessible
        upload dropzones and controls, visible focus indicators, light/dark themes, and
        <code>prefers-reduced-motion</code> support.
      </p>
      <p className="text-muted-foreground">
        If you encounter an accessibility barrier, please report it via the{' '}
        <Link to="/contact" className="text-primary hover:underline">
          Contact page
        </Link>
        .
      </p>
    </LegalShell>
  );
}
