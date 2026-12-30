import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Accessibility,
  ArrowRight,
  Calendar,
  Check,
  Compass,
  Globe,
  Lock,
  Mail,
  ShieldCheck,
  Target,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { BRAND_INFO, TOOL_CATEGORIES, getActiveTools, getToolsByCategory } from '@alp-tools/shared';
import { usePublicSettings } from '@/hooks/usePublicSettings';
import { SocialLinksList } from '@/components/common/SocialLinksList';
import { apiRequest } from '@/services/apiClient';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export function AboutPage() {
  const settings = usePublicSettings();
  const activeCount = getActiveTools().length;
  const showFounderSocials = settings.socialVisibility?.showFounderSocials !== false;
  const showOfficialSocials = settings.socialVisibility?.showOfficialSocials !== false;

  const pillars = [
    {
      icon: Accessibility,
      title: 'Accessibility',
      desc: 'Designed around keyboard navigation, readable typography, light and dark themes, mobile layouts, and WCAG 2.2 AA practices.',
    },
    {
      icon: ShieldCheck,
      title: 'Privacy First',
      desc: 'Compatible browser tools process files locally on your device. Remote processing and AI tools disclose data handling clearly before submission.',
    },
    {
      icon: Lock,
      title: 'Security',
      desc: 'Isolated worker authentication, magic-byte file verification, temporary file cleanup, encrypted tokens, and mandatory TOTP MFA for administrators.',
    },
    {
      icon: Zap,
      title: 'Everyday Productivity',
      desc: 'Fast workflows without forced sign-ups for client-side tools, built so students, developers, and small businesses can get work done in one tab.',
    },
  ];

  return (
    <div className="container max-w-5xl py-12 space-y-10">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Badge variant="outline" className="gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Launched {BRAND_INFO.launchDate}
          </Badge>
          <Badge variant="outline">Version {settings.appVersion || BRAND_INFO.initialVersion}</Badge>
          <Badge variant="outline" className="gap-1.5">
            <Globe className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Made in {BRAND_INFO.countryOfOrigin}
          </Badge>
          <Badge>{activeCount} Active Tools</Badge>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">About ALP Tools</h1>
        <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-3xl">
          <strong className="text-foreground">{BRAND_INFO.name}</strong> ({BRAND_INFO.tagline}) is an
          all-in-one digital utility platform created in {BRAND_INFO.countryOfOrigin} by{' '}
          <strong className="text-foreground">{BRAND_INFO.founderName}</strong> and first publicly
          launched on {BRAND_INFO.launchDate}. Built for students, developers, professionals, and
          small businesses, ALP Tools brings everyday document, image, calculation, developer,
          business, and AI utilities together under one privacy-conscious interface.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Target className="h-5 w-5 text-primary" aria-hidden="true" />
              Our Mission
            </CardTitle>
            <CardDescription className="text-sm leading-relaxed pt-1">
              Provide fast, honest, privacy-first everyday digital utilities that anyone can use
              across desktop and mobile without cluttered ads, hidden uploads, or unnecessary barriers.
            </CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Compass className="h-5 w-5 text-primary" aria-hidden="true" />
              Our Vision
            </CardTitle>
            <CardDescription className="text-sm leading-relaxed pt-1">
              Maintain a transparent hybrid architecture where browser-capable tools run locally on
              your device while server-side and AI workflows stay cleanly bounded, verifiable, and
              accessible from {BRAND_INFO.websiteUrl}.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="text-lg">Founder &amp; Developer</CardTitle>
            <CardDescription>
              Founded and developed independently by {BRAND_INFO.founderName} in {BRAND_INFO.countryOfOrigin}.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p className="leading-relaxed">
              {BRAND_INFO.founderName} architected ALP Tools from scratch as a modular SaaS utility
              suite combining client-side browser engines, isolated document processing, business
              billing calculators, and quota-guarded Gemini AI tools.
            </p>
            {showFounderSocials && (
              <div className="space-y-2 pt-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
                  Connect with {BRAND_INFO.founderName} (Personal Founder Profiles)
                </p>
                <SocialLinksList
                  socials={settings.founderSocials}
                  ownerLabel={BRAND_INFO.founderName}
                />
              </div>
            )}
            {showOfficialSocials && (
              <div className="space-y-2 pt-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
                  Official ALP Tools Accounts
                </p>
                <SocialLinksList
                  socials={settings.officialSocials}
                  ownerLabel="ALP Tools Official"
                />
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="text-lg">Platform Journey</CardTitle>
            <CardDescription>Public release timeline</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="border-l-2 border-primary pl-4 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-foreground">
                  Version {BRAND_INFO.initialVersion} — Initial Public Release
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{BRAND_INFO.launchDate}</p>
              <p className="text-muted-foreground">
                Launched publicly at {BRAND_INFO.websiteUrl} with {activeCount} active utilities across
                all seven categories, user accounts, Business Workspace, and Admin TOTP MFA.
              </p>
            </div>
            <Link
              to="/changelog"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              <span>View full release changelog</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </CardContent>
        </Card>
      </div>

      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Seven Tool Categories</h2>
            <p className="text-sm text-muted-foreground">
              Explore {activeCount} utilities organized across specialized categories.
            </p>
          </div>
          <Link to="/tools" className="text-sm font-medium text-primary hover:underline">
            Browse all tools →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TOOL_CATEGORIES.map((cat) => {
            const count = getToolsByCategory(cat.slug).length;
            return (
              <Link
                key={cat.id}
                to={`/tools/${cat.slug}`}
                className="rounded-lg border bg-card p-4 transition-colors hover:border-primary/40"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-semibold text-sm text-foreground">{cat.name}</span>
                  <Badge variant="muted">{count}</Badge>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2">{cat.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight">Our Core Commitments</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <Card key={p.title}>
                <CardHeader className="space-y-1.5">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                    {p.title}
                  </CardTitle>
                  <CardDescription className="text-sm leading-relaxed">{p.desc}</CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export function ContactPage() {
  const settings = usePublicSettings();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiRequest('/contact', {
        method: 'POST',
        body: { name, email, subject, message },
      });
      toast.success('Message sent! We will review it shortly.');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container max-w-2xl py-12 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Contact Us</h1>
        <p className="text-muted-foreground">
          Have a question, bug report, or feature request? Send us a message below
          {settings.supportEmail ? (
            <>
              {' '}or email{' '}
              <a
                href={`mailto:${settings.supportEmail}`}
                className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                {settings.supportEmail}
              </a>
              .
            </>
          ) : (
            '.'
          )}
        </p>
      </div>
      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              placeholder="Your name"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              type="email"
              placeholder="you@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              placeholder="Subject"
              required
              minLength={3}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
            <textarea
              rows={5}
              required
              minLength={10}
              placeholder="Your message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-md border border-input bg-background p-3 text-sm"
            />
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Sending...' : 'Send Message'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export function PricingPage() {
  const { user } = useAuthStore();
  const [busyPlan, setBusyPlan] = useState('');
  const { data } = useQuery({
    queryKey: ['subscription-plans'],
    queryFn: () => apiRequest('/plans'),
  });

  const plans = data?.data?.plans || [
    {
      id: 'FREE',
      name: 'Free',
      amountMinor: 0,
      currency: 'INR',
      features: ['All client-side digital tools', '15 AI requests per day (when AI is enabled)'],
    },
    {
      id: 'PRO',
      name: 'Pro',
      amountMinor: 9900,
      currency: 'INR',
      features: ['150 AI requests per day (when AI is enabled)', 'Ad-free experience'],
    },
    {
      id: 'BUSINESS',
      name: 'Business',
      amountMinor: 29900,
      currency: 'INR',
      features: ['500 AI requests per day (when AI is enabled)', 'Full Business Workspace'],
    },
  ];
  const paymentsEnabled = Boolean(data?.data?.paymentsEnabled);

  const handleUpgrade = async (planId) => {
    setBusyPlan(planId);
    try {
      const orderRes = await apiRequest('/payments/create-order', {
        method: 'POST',
        body: { planId },
      });
      if (!window.Razorpay) {
        toast.info(`Order ${orderRes.data.orderId} created. Load Razorpay Checkout script to complete payment.`);
        return;
      }
      const rzp = new window.Razorpay({
        key: orderRes.data.keyId,
        amount: orderRes.data.amountMinor,
        currency: orderRes.data.currency,
        order_id: orderRes.data.orderId,
        name: 'ALP Tools',
        description: `${planId} Plan Subscription`,
        handler: async (response) => {
          await apiRequest('/payments/verify', {
            method: 'POST',
            body: {
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
            },
          });
          toast.success(`Upgraded to ${planId}!`);
        },
      });
      rzp.open();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyPlan('');
    }
  };

  return (
    <div className="container py-12 space-y-8">
      <div className="text-center space-y-2 max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight">Plans &amp; Pricing</h1>
        <p className="text-muted-foreground">
          {paymentsEnabled
            ? 'Choose a plan backed by verified online checkout.'
            : 'Online checkout is currently unavailable while payment gateway setup and billing policies are being finalized. Free tools remain available without an account.'}
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {plans.map((plan) => {
          const isCurrent = (user?.plan || 'FREE') === plan.id;
          const isPopular = plan.id === 'PRO';
          return (
            <Card
              key={plan.id}
              className={`flex flex-col justify-between shadow-sm ${
                isPopular ? 'border-primary ring-1 ring-primary/20' : ''
              }`}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{plan.name}</CardTitle>
                  {isPopular && <Badge>Popular</Badge>}
                </div>
                <p className="text-3xl font-bold pt-3">
                  ₹{(plan.amountMinor / 100).toFixed(0)}
                  <span className="text-sm font-normal text-muted-foreground"> / month</span>
                </p>
              </CardHeader>
              <CardContent className="space-y-5 flex-1 flex flex-col justify-between">
                <ul className="space-y-2.5 text-sm text-muted-foreground">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                {plan.amountMinor > 0 && (
                  user ? (
                    <Button
                      className="w-full"
                      disabled={!paymentsEnabled || isCurrent || busyPlan === plan.id}
                      onClick={() => handleUpgrade(plan.id)}
                    >
                      {isCurrent
                        ? 'Current Plan'
                        : !paymentsEnabled
                        ? 'Payments Disabled'
                        : busyPlan === plan.id
                        ? 'Starting Checkout...'
                        : `Upgrade to ${plan.name}`}
                    </Button>
                  ) : (
                    <Link to="/login" className="block">
                      <Button variant="outline" className="w-full">Sign in to Upgrade</Button>
                    </Link>
                  )
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function StatusPage() {
  const apiBase = import.meta.env.VITE_API_URL || '/api/v1';
  const { data, isLoading, isError } = useQuery({
    queryKey: ['system-health'],
    queryFn: async () => {
      const res = await fetch(`${apiBase}/health`);
      if (!res.ok) throw new Error('Health check failed');
      return res.json();
    },
  });
  const { data: intData } = useQuery({
    queryKey: ['public-integrations'],
    queryFn: async () => {
      const res = await fetch(`${apiBase}/site/integrations-status`);
      if (!res.ok) throw new Error('Integration check failed');
      return res.json();
    },
  });
  const subsystems = intData?.data?.subsystems || {};

  return (
    <div className="container max-w-3xl py-12 space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">System Status</h1>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg">API Service</CardTitle>
            <CardDescription>Live status from /api/v1/health</CardDescription>
          </div>
          {isLoading ? (
            <Badge variant="muted">Checking...</Badge>
          ) : isError ? (
            <Badge variant="destructive">Unavailable</Badge>
          ) : (
            <Badge>{data?.data?.status === 'ok' ? 'Operational' : 'Unknown'}</Badge>
          )}
        </CardHeader>
      </Card>
      {Object.keys(subsystems).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Service Subsystems</CardTitle>
            <CardDescription>Real-time public availability across platform services</CardDescription>
          </CardHeader>
          <CardContent className="divide-y text-sm">
            {Object.entries(subsystems).map(([name, status]) => (
              <div key={name} className="flex items-center justify-between py-2.5">
                <span className="font-medium capitalize">{name.replace(/([A-Z])/g, ' $1')}</span>
                <Badge variant={status === 'healthy' ? 'default' : 'outline'}>
                  {String(status).replace(/_/g, ' ')}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export function LegalPage({ title, summary }) {
  return (
    <div className="container max-w-3xl py-12 space-y-4">
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      <p className="text-muted-foreground leading-relaxed">{summary}</p>
    </div>
  );
}
