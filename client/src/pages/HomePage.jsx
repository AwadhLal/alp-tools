import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import {
  ShieldCheck,
  Zap,
  Laptop,
  Lock,
  ArrowRight,
  Smartphone,
  UserCheck,
  MousePointerClick,
  Upload,
  Download,
} from 'lucide-react';
import {
  TOOL_CATEGORIES,
  getActiveTools,
  getPopularTools,
  getToolsByCategory,
} from '@alp-tools/shared';
import { getCategoryTheme } from '@/lib/categoryTheme';
import { apiRequest } from '@/services/apiClient';
import { ToolCard } from '@/components/tools/ToolCard';
import { ToolSearchInput } from '@/components/common/ToolSearchInput';
import { Accordion } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const POPULAR_SHORTCUTS = [
  { label: 'Merge PDF', to: '/tools/pdf/merge-pdf' },
  { label: 'Image Compressor', to: '/tools/image/image-compressor' },
  { label: 'JSON Formatter', to: '/tools/developer/json-formatter' },
  { label: 'GST Calculator', to: '/tools/business/gst-calculator' },
  { label: 'QR Code', to: '/tools/utility/qr-code-generator' },
];

const ACTIVE_TOOLS_COUNT = getActiveTools().length;

const FAQS = [
  {
    q: 'Are the core tools on ALP Tools free to use?',
    a: `Yes. All ${ACTIVE_TOOLS_COUNT} active client-side and standard utility tools are free to use without a paid subscription.`,
  },
  {
    q: 'Do I need to create an account?',
    a: 'No registration is required for browser-side tools. An account is needed to save favorites, track history, sync Business Workspace records, run AI tools, or manage plans.',
  },
  {
    q: 'How does file privacy work?',
    a: 'Browser-side tools (PDF merge/split/rotate/JPG, image compression/resizing/OCR, developer tools, and calculators) process data locally in your browser without uploading files. Server-side and AI tools clearly indicate remote processing before submission.',
  },
  {
    q: 'Which file formats and limits are supported?',
    a: 'Each tool displays its accepted MIME formats (such as PDF, JPEG, PNG, and WebP) and per-file size limits directly on the tool page.',
  },
  {
    q: 'How do AI and advanced document tools handle privacy and limits?',
    a: 'AI assistant tools require an authenticated session and enforce daily request quotas, while advanced PDF and background-removal tools run inside isolated processing workers with automatic temporary file cleanup.',
  },
  {
    q: 'What subscription plans are available?',
    a: `ALP Tools defines Free (₹0), Pro (₹99/month), and Business (₹299/month) plans. All ${ACTIVE_TOOLS_COUNT} active tools are accessible within Free tier limits today, while online paid checkout remains paused until billing policy approval and webhook setup are finalized.`,
  },
  {
    q: 'How can I report a bug or request support?',
    a: 'Visit the Contact Us page to send a message directly to the ALP Tools support queue.',
  },
];

function getRecentTools(activeTools) {
  try {
    const ids = JSON.parse(localStorage.getItem('alp-recent-tools') || '[]');
    if (!Array.isArray(ids)) return [];
    const map = Object.fromEntries(activeTools.map((t) => [t.id, t]));
    return ids.map((id) => map[id]).filter(Boolean).slice(0, 4);
  } catch {
    return [];
  }
}

export function HomePage() {
  const { t, i18n } = useTranslation();

  const activeTools = getActiveTools();
  const popularTools = getPopularTools().slice(0, 8);
  const recentTools = getRecentTools(activeTools);

  const { data: blogData } = useQuery({
    queryKey: ['home-blog'],
    queryFn: () => apiRequest('/blog'),
    retry: false,
  });
  const latestArticles = (blogData?.data?.posts || []).slice(0, 3);

  const isHindi = i18n.language === 'hi';

  return (
    <div className="space-y-20 pb-8">
      {/* Hero Section */}
      <section className="border-b bg-card bg-hero-surface py-14 md:py-20">
        <div className="container max-w-4xl text-center space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border bg-background px-3.5 py-1 text-xs font-medium text-muted-foreground shadow-sm">
            <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
            <span>{activeTools.length} Active Tools • Privacy-First Digital Utilities</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground leading-[1.15]">
            {isHindi ? (
              t('tagline')
            ) : (
              <>
                One Platform. <span className="text-primary">Every Digital Need.</span>
              </>
            )}
          </h1>

          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            {t('heroDescription')}
          </p>

          <div className="max-w-2xl mx-auto pt-1 space-y-3">
            <ToolSearchInput
              size="lg"
              showSubmitButton
              submitLabel={t('home.exploreTools')}
              placeholder={t('nav.searchPlaceholder')}
            />

            <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="text-muted-foreground">{t('home.popularSearches')}:</span>
              {POPULAR_SHORTCUTS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="rounded-full border bg-background px-2.5 py-1 font-medium text-muted-foreground hover:border-primary/50 hover:text-primary transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link to="/tools">
              <Button variant="outline" size="sm">
                {t('home.browseCategories')}
              </Button>
            </Link>
            <Link to="/privacy-policy">
              <Button variant="ghost" size="sm">
                {t('home.privacyTitle')} <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Recently Used Tools (only shown when real local history exists) */}
      {recentTools.length > 0 && (
        <section className="container space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight">{t('home.recentlyUsed')}</h2>
            <Link to="/tools" className="text-sm font-medium text-primary hover:underline">
              {t('home.viewAll')}
            </Link>
          </div>
          <div
            className={cn(
              'grid grid-cols-1 gap-4',
              recentTools.length === 1 && 'max-w-sm',
              recentTools.length === 2 && 'sm:grid-cols-2 max-w-3xl',
              recentTools.length === 3 && 'sm:grid-cols-2 lg:grid-cols-3',
              recentTools.length >= 4 && 'sm:grid-cols-2 lg:grid-cols-4'
            )}
          >
            {recentTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        </section>
      )}

      {/* Popular Tools */}
      <section className="container space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">{t('home.popularTools')}</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Everyday utilities ready to run directly in your browser.
            </p>
          </div>
          <Link to="/tools" className="text-sm font-medium text-primary hover:underline shrink-0">
            {t('home.viewAll')} ({activeTools.length})
          </Link>
        </div>

        {popularTools.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {popularTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-8 text-center text-sm text-muted-foreground">
              {t('home.noActiveToolsYet')}
            </CardContent>
          </Card>
        )}
      </section>

      {/* All Tool Categories */}
      <section className="container space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{t('home.allCategories')}</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Explore specialized tools organized by workflow.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {TOOL_CATEGORIES.map((category) => {
            const theme = getCategoryTheme(category.slug);
            const Icon = theme.icon;
            const count = getToolsByCategory(category.slug).length;
            return (
              <Link
                key={category.id}
                to={`/tools/${category.slug}`}
                className={cn(
                  'group flex flex-col justify-between rounded-xl border bg-card p-6 shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  theme.hoverBorder
                )}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div
                      className={cn(
                        'flex h-12 w-12 items-center justify-center rounded-xl',
                        theme.iconBg
                      )}
                    >
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <Badge variant="outline">
                      {count > 0 ? `${count} active` : 'Unavailable'}
                    </Badge>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-semibold text-base group-hover:text-primary transition-colors">
                      {category.name}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {category.description}
                    </p>
                  </div>
                </div>
                <div className={cn('mt-4 flex items-center gap-1 text-xs font-medium', theme.accentText)}>
                  <span>{count > 0 ? 'Browse tools' : 'View status'}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Why Choose ALP Tools */}
      <section className="container space-y-6">
        <h2 className="text-2xl font-bold tracking-tight">{t('home.whyChoose')}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              icon: Laptop,
              title: 'Browser-First Processing',
              desc: 'Compatible PDF, image, developer, and calculator tools run locally in your browser without uploading files.',
            },
            {
              icon: ShieldCheck,
              title: 'Transparent Privacy',
              desc: 'Every tool page clearly states whether processing occurs locally on your device or on our secure backend.',
            },
            {
              icon: UserCheck,
              title: 'No Sign-Up Required for Basics',
              desc: 'Use everyday utilities immediately without creating an account.',
            },
            {
              icon: Zap,
              title: 'Fast & Code-Split',
              desc: 'Tool engines load on demand so pages stay responsive across devices.',
            },
            {
              icon: Smartphone,
              title: 'Mobile-Friendly & Accessible',
              desc: 'Designed for mobile, tablet, and desktop with light/dark themes and English & Hindi support.',
            },
            {
              icon: Lock,
              title: 'Zero Hidden Data Retention',
              desc: 'Temporary browser object URLs are revoked after use and analytics never store raw files, inputs, or generated passwords.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="shadow-sm">
                <CardHeader className="space-y-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <CardTitle className="text-base">{item.title}</CardTitle>
                  <CardDescription className="leading-relaxed">{item.desc}</CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Privacy & Trust Section */}
      <section className="container">
        <div className="rounded-2xl border bg-card p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-primary font-semibold text-sm">
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>{t('home.privacyTitle')}</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight">
              Clear separation between local and server processing
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Compatible file tools execute in your browser memory and revoke temporary URLs after
              use. Server-side features (such as Business Workspace persistence or AI tools when
              enabled) transmit only what is required over HTTPS and never store raw tool inputs or
              generated passwords in analytics.
            </p>
          </div>
          <Link to="/privacy-policy" className="shrink-0">
            <Button variant="outline">Read Privacy Policy</Button>
          </Link>
        </div>
      </section>

      {/* How It Works */}
      <section className="container space-y-6">
        <h2 className="text-2xl font-bold tracking-tight">{t('home.howItWorks')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              step: 'Step 1',
              icon: MousePointerClick,
              title: 'Choose a tool',
              desc: 'Use the search bar or browse categories to open the exact utility you need.',
            },
            {
              step: 'Step 2',
              icon: Upload,
              title: 'Enter data or upload files',
              desc: 'Paste text, configure options, or drop supported files into the workspace.',
            },
            {
              step: 'Step 3',
              icon: Download,
              title: 'Process and download or copy',
              desc: 'Review your output immediately, copy or download the result, and reset anytime.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.step} className="shadow-sm">
                <CardHeader className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline">{item.step}</Badge>
                    <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                  </div>
                  <CardTitle className="text-base pt-1">{item.title}</CardTitle>
                  <CardDescription className="leading-relaxed">{item.desc}</CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Latest Useful Articles */}
      {latestArticles.length > 0 && (
        <section className="container space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight">{t('home.latestArticles')}</h2>
            <Link to="/blog" className="text-sm font-medium text-primary hover:underline">
              All articles
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {latestArticles.map((post) => (
              <Link key={post._id} to={`/blog/${post.slug}`}>
                <Card className="h-full hover:border-primary/60 transition-colors">
                  <CardHeader>
                    <CardTitle className="text-base">{post.title}</CardTitle>
                    <CardDescription>{post.excerpt}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* FAQ Accordion */}
      <section className="container max-w-4xl space-y-6">
        <div className="text-center space-y-1.5">
          <h2 className="text-2xl font-bold tracking-tight">{t('home.faqTitle')}</h2>
          <p className="text-sm text-muted-foreground">
            Clear answers on privacy, supported formats, accounts, and plans.
          </p>
        </div>
        <Accordion items={FAQS} />
      </section>
    </div>
  );
}
