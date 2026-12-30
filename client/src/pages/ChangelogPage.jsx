import { Link } from 'react-router-dom';
import { AlertCircle, Calendar, CheckCircle2, Sparkles } from 'lucide-react';
import { BRAND_INFO } from '@alp-tools/shared';
import { usePublicSettings } from '@/hooks/usePublicSettings';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const RELEASES = [
  {
    version: BRAND_INFO.initialVersion,
    date: BRAND_INFO.launchDate,
    title: 'Initial Public Release',
    summary:
      'First public deployment of ALP Tools — One Platform. Every Digital Need., founded and developed by Awadh Lal.',
    highlights: [
      '56 tools across seven categories (PDF, Image, Student, Developer, Daily Utility, Business, and AI).',
      'Browser-first PDF and image processing plus isolated server-side PDF compression, AES-256 protection, unlocking, and U2-Net background removal.',
      'Student and developer utilities including CGPA/attendance/marks calculators, JSON formatter, JWT decoder, Regex tester, and sandboxed HTML preview.',
      'Business workspace and everyday utility tools with GST calculations, invoices, quotations, expenses, udhaar ledger, and QR/password generators.',
      'AI-powered productivity tools integrated with Gemini API, usage quotas, and pre-submission privacy consent.',
      'User authentication and personal dashboards with Google OAuth PKCE, email verification, favorites, history, and session management.',
      'Administrator console with role-based access control, mandatory TOTP MFA, audit logs, blog management, and dynamic site settings.',
      `Initial public deployment on ${BRAND_INFO.websiteUrl}.`,
    ],
  },
];

export function ChangelogPage() {
  const settings = usePublicSettings();

  return (
    <div className="container max-w-4xl py-12 space-y-8">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Badge className="gap-1.5">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Current Version: {settings.appVersion || BRAND_INFO.initialVersion}
          </Badge>
          <Badge variant="outline" className="gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Launched {BRAND_INFO.launchDate}
          </Badge>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Changelog</h1>
        <p className="text-muted-foreground leading-relaxed">
          Official release history and platform milestones for {BRAND_INFO.name}.
        </p>
      </div>

      <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 flex items-start gap-3 text-sm">
        <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-semibold text-foreground">Initial-Release Limits &amp; Availability Notice</p>
          <p className="text-muted-foreground text-xs leading-relaxed">
            Features in the initial public release may carry free-tier usage limits, daily AI
            request quotas, a 5 MB per-file upload limit on server-processed tools, occasional
            cold-start wake delays on hosted services, or temporary availability restrictions while
            paid checkout policies await final activation.
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {RELEASES.map((release) => (
          <Card key={release.version}>
            <CardHeader className="border-b pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Badge>Version {release.version}</Badge>
                  <CardTitle className="text-xl">{release.title}</CardTitle>
                </div>
                <span className="text-sm font-medium text-muted-foreground">{release.date}</span>
              </div>
              <CardDescription className="pt-1 text-sm">{release.summary}</CardDescription>
            </CardHeader>
            <CardContent className="pt-5 space-y-3">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Release Highlights
              </h2>
              <ul className="space-y-2.5 text-sm">
                {release.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="text-foreground leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-3 text-xs text-muted-foreground">
                Explore{' '}
                <Link to="/tools" className="text-primary font-medium hover:underline">
                  all 56 tools
                </Link>{' '}
                or check live subsystem status on{' '}
                <Link to="/status" className="text-primary font-medium hover:underline">
                  System Status
                </Link>
                .
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
