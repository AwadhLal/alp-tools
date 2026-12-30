import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Check } from 'lucide-react';
import { toast } from 'sonner';
import { apiRequest } from '@/services/apiClient';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export function AboutPage() {
  return (
    <div className="container max-w-3xl py-12 space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">About ALP Tools</h1>
      <p className="text-muted-foreground leading-relaxed">
        ALP Tools is an all-in-one digital utility SaaS platform founded by Awadh Lal. Our mission
        is to provide fast, accessible, privacy-first tools for students, developers,
        professionals, and businesses.
      </p>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Our Architecture Promise</CardTitle>
          <CardDescription>
            Every tool that can run locally in your browser does so without uploading your files.
            Server-side tools clearly disclose their processing mode before execution.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}

export function ContactPage() {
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
          Have a question, bug report, or feature request? Send us a message.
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
