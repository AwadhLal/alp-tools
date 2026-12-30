import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  ANNOUNCEMENT_CTA_MAX,
  ANNOUNCEMENT_MESSAGE_MAX,
  ANNOUNCEMENT_TYPES,
  ANNOUNCEMENT_TYPE_LABELS,
  BRAND_INFO,
  DEFAULT_ANNOUNCEMENT,
  DEFAULT_SITE_SETTINGS,
  EMPTY_SOCIALS,
  SOCIAL_PLATFORMS,
  isAnnouncementActive,
  normalizeAnnouncement,
  sanitizeAnnouncementUrl,
} from '@alp-tools/shared';
import { AnnouncementBanner } from '@/components/common/AnnouncementBanner';
import { apiRequest } from '@/services/apiClient';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function AdminOverviewPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-overview'],
    queryFn: () => apiRequest('/admin/overview'),
  });
  const stats = data?.data;

  if (isLoading) return <p className="text-sm text-muted-foreground">Loading overview...</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Admin Overview</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardDescription>Total Users</CardDescription>
            <CardTitle className="text-2xl">{stats?.totalUsers ?? 0}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Active Users (30d)</CardDescription>
            <CardTitle className="text-2xl">{stats?.activeUsers30d ?? 0}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Total Tool Runs</CardDescription>
            <CardTitle className="text-2xl">{stats?.totalToolRuns ?? 0}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Active Tools</CardDescription>
            <CardTitle className="text-2xl">{stats?.activeToolsCount ?? 0}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Pending Feedback</CardDescription>
            <CardTitle className="text-2xl">{stats?.pendingFeedback ?? 0}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>New Contact Messages</CardDescription>
            <CardTitle className="text-2xl">{stats?.openContacts ?? 0}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Top Used Tools</CardTitle>
        </CardHeader>
        <CardContent className="divide-y text-sm">
          {(stats?.topTools || []).length === 0 ? (
            <p className="py-4 text-muted-foreground">No tool usage recorded yet.</p>
          ) : (
            stats.topTools.map((t) => (
              <div key={t.toolId} className="flex justify-between py-2">
                <span className="font-medium">{t.toolId}</span>
                <Badge variant="muted">{t.count} run(s)</Badge>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function AdminAnalyticsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: () => apiRequest('/admin/analytics'),
  });
  const { data: aiData } = useQuery({
    queryKey: ['admin-ai-usage'],
    queryFn: () => apiRequest('/admin/ai-usage'),
  });
  const events = data?.data?.toolEvents || [];
  const ai = aiData?.data;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Real Usage Analytics &amp; AI Quotas</h1>
      {ai && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">AI Usage &amp; Plan Daily Quotas</CardTitle>
            <CardDescription>
              Provider: {ai.configured ? 'Configured' : 'Not configured'} • Model: {ai.model}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded border p-3">
                <p className="text-xs text-muted-foreground">Requests Today (UTC)</p>
                <p className="text-xl font-semibold">{ai.totalDailyRequests ?? 0}</p>
              </div>
              <div className="rounded border p-3">
                <p className="text-xs text-muted-foreground">Tokens Today (UTC)</p>
                <p className="text-xl font-semibold">{ai.totalDailyTokens ?? 0}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {(ai.planLimits || []).map((p) => (
                <Badge key={p.plan} variant="outline">
                  {p.name}: {p.dailyAiLimit}/day
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading analytics...</p>
      ) : events.length > 0 ? (
        <Card>
          <CardContent className="pt-4 divide-y text-sm">
            {events.map((ev, i) => (
              <div key={`${ev.toolId}-${ev.status}-${i}`} className="flex justify-between py-2.5">
                <span className="font-medium">
                  {ev.toolId} <Badge variant="muted">{ev.status}</Badge>
                </span>
                <span className="text-muted-foreground">
                  {ev.count} run(s) • avg {ev.avgDurationMs} ms
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            No real tool usage events recorded yet.
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export function AdminUsersPage() {
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuthStore();
  const { data } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => apiRequest('/admin/users'),
  });
  const users = data?.data?.users || [];

  const handleStatusChange = async (id, accountStatus) => {
    try {
      await apiRequest(`/admin/users/${id}/status`, {
        method: 'PATCH',
        body: { accountStatus },
      });
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success('User status updated.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRoleChange = async (id, role) => {
    try {
      await apiRequest(`/admin/users/${id}/role`, {
        method: 'PATCH',
        body: { role },
      });
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success('User role updated.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Users</h1>
      <Card>
        <CardContent className="pt-4 divide-y text-sm">
          {users.map((u) => (
            <div key={u.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3">
              <div>
                <p className="font-medium">{u.name}</p>
                <p className="text-xs text-muted-foreground">
                  {u.email} • <Badge variant="muted">{u.role}</Badge>{' '}
                  <Badge variant="outline">{u.accountStatus}</Badge>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <select
                  aria-label={`Status for ${u.email}`}
                  value={u.accountStatus}
                  onChange={(e) => handleStatusChange(u.id, e.target.value)}
                  className="h-8 rounded border border-input bg-background px-2 text-xs"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="SUSPENDED">SUSPENDED</option>
                </select>
                {currentUser?.role === 'SUPER_ADMIN' && (
                  <select
                    aria-label={`Role for ${u.email}`}
                    value={u.role}
                    onChange={(e) => handleRoleChange(u.id, e.target.value)}
                    className="h-8 rounded border border-input bg-background px-2 text-xs"
                  >
                    <option value="USER">USER</option>
                    <option value="ADMIN">ADMIN</option>
                    <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                  </select>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function AdminToolsPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('');
  const { data } = useQuery({
    queryKey: ['admin-tools'],
    queryFn: () => apiRequest('/admin/tools'),
  });
  const tools = (data?.data?.tools || []).filter(
    (t) =>
      !filter ||
      t.name.toLowerCase().includes(filter.toLowerCase()) ||
      t.category.toLowerCase().includes(filter.toLowerCase())
  );

  const handleStatusChange = async (toolId, status) => {
    try {
      await apiRequest(`/admin/tools/${toolId}/status`, {
        method: 'PATCH',
        body: { status },
      });
      queryClient.invalidateQueries({ queryKey: ['admin-tools'] });
      toast.success(`Updated ${toolId} status to ${status}.`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">Tool Registry ({tools.length})</h1>
        <Input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter tools or category..."
          aria-label="Filter tools"
          className="max-w-xs"
        />
      </div>
      <Card>
        <CardContent className="pt-4 divide-y text-sm">
          {tools.map((t) => (
            <div key={t.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-2.5">
              <div>
                <p className="font-medium">{t.name}</p>
                <p className="text-xs text-muted-foreground">
                  /{t.category}/{t.slug} • {t.processingMode}
                </p>
              </div>
              <select
                aria-label={`Availability for ${t.name}`}
                value={t.status}
                onChange={(e) => handleStatusChange(t.id, e.target.value)}
                className="h-8 rounded border border-input bg-background px-2 text-xs"
              >
                <option value="active">active</option>
                <option value="disabled">disabled</option>
                <option value="maintenance">maintenance</option>
              </select>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function AdminBlogPage() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState('PUBLISHED');

  const { data } = useQuery({
    queryKey: ['admin-blog'],
    queryFn: () => apiRequest('/admin/blog'),
  });
  const posts = data?.data?.posts || [];

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/admin/blog', {
        method: 'POST',
        body: { title, slug, excerpt, content, status },
      });
      setTitle('');
      setSlug('');
      setExcerpt('');
      setContent('');
      queryClient.invalidateQueries({ queryKey: ['admin-blog'] });
      toast.success('Blog post created.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    await apiRequest(`/admin/blog/${id}`, { method: 'DELETE' });
    queryClient.invalidateQueries({ queryKey: ['admin-blog'] });
    toast.success('Post deleted.');
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Blog Management</h1>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Create Blog Post</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="space-y-3">
            <Input
              placeholder="Post title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Input
              placeholder="url-slug (lowercase-with-hyphens)"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
            />
            <Input
              placeholder="Short excerpt (min 10 chars)"
              required
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
            />
            <textarea
              rows={5}
              required
              placeholder="Article content..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full rounded-md border border-input bg-background p-3 text-sm"
            />
            <div className="flex items-center gap-3">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="DRAFT">DRAFT</option>
                <option value="PUBLISHED">PUBLISHED</option>
              </select>
              <Button type="submit">Save Post</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Existing Posts ({posts.length})</CardTitle>
        </CardHeader>
        <CardContent className="divide-y text-sm">
          {posts.map((p) => (
            <div key={p._id} className="flex items-center justify-between py-2.5">
              <div>
                <p className="font-medium">{p.title}</p>
                <p className="text-xs text-muted-foreground">
                  /blog/{p.slug} • {p.status}
                </p>
              </div>
              <Button size="sm" variant="destructive" onClick={() => handleDelete(p._id)}>
                Delete
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function AdminFeedbackPage() {
  const queryClient = useQueryClient();
  const { data: fbData } = useQuery({
    queryKey: ['admin-feedback'],
    queryFn: () => apiRequest('/admin/feedback'),
  });
  const { data: contactData } = useQuery({
    queryKey: ['admin-contact'],
    queryFn: () => apiRequest('/admin/contact'),
  });

  const feedback = fbData?.data?.feedback || [];
  const messages = contactData?.data?.messages || [];

  const updateFb = async (id, status) => {
    await apiRequest(`/admin/feedback/${id}`, { method: 'PATCH', body: { status } });
    queryClient.invalidateQueries({ queryKey: ['admin-feedback'] });
  };

  const updateContact = async (id, status) => {
    await apiRequest(`/admin/contact/${id}`, { method: 'PATCH', body: { status } });
    queryClient.invalidateQueries({ queryKey: ['admin-contact'] });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Feedback &amp; Contact Messages</h1>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Contact Messages ({messages.length})</CardTitle>
        </CardHeader>
        <CardContent className="divide-y text-sm">
          {messages.map((m) => (
            <div key={m._id} className="py-3 flex justify-between gap-4">
              <div>
                <p className="font-medium">{m.subject}</p>
                <p className="text-xs text-muted-foreground">
                  {m.name} ({m.email})
                </p>
                <p className="mt-1">{m.message}</p>
              </div>
              <select
                value={m.status}
                onChange={(e) => updateContact(m._id, e.target.value)}
                className="h-8 rounded border border-input bg-background px-2 text-xs"
              >
                <option value="NEW">NEW</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="RESOLVED">RESOLVED</option>
              </select>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Feedback ({feedback.length})</CardTitle>
        </CardHeader>
        <CardContent className="divide-y text-sm">
          {feedback.map((f) => (
            <div key={f._id} className="py-3 flex justify-between gap-4">
              <div>
                <p>{f.message}</p>
                <p className="text-xs text-muted-foreground">{f.toolId || 'General'}</p>
              </div>
              <select
                value={f.status}
                onChange={(e) => updateFb(f._id, e.target.value)}
                className="h-8 rounded border border-input bg-background px-2 text-xs"
              >
                <option value="PENDING">PENDING</option>
                <option value="REVIEWED">REVIEWED</option>
                <option value="RESOLVED">RESOLVED</option>
              </select>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function toLocalDateTimeInput(isoValue) {
  if (!isoValue) return '';
  const dt = new Date(isoValue);
  if (Number.isNaN(dt.getTime())) return '';
  const offset = dt.getTimezoneOffset();
  const local = new Date(dt.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

function fromLocalDateTimeInput(localValue) {
  const trimmed = String(localValue || '').trim();
  if (!trimmed) return '';
  const dt = new Date(trimmed);
  return Number.isNaN(dt.getTime()) ? '' : dt.toISOString();
}

function getAnnouncementStatusMeta(announcement) {
  if (!announcement.enabled) {
    return { label: 'Disabled', variant: 'secondary' };
  }
  if (!announcement.message.trim()) {
    return { label: 'Missing Message', variant: 'destructive' };
  }
  const nowMs = Date.now();
  if (announcement.startsAt && Date.parse(announcement.startsAt) > nowMs) {
    return { label: 'Scheduled (Future Start)', variant: 'outline' };
  }
  if (announcement.expiresAt && Date.parse(announcement.expiresAt) < nowMs) {
    return { label: 'Expired', variant: 'outline' };
  }
  return { label: 'Active on Site', variant: 'default' };
}

export function AdminSettingsPage() {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: () => apiRequest('/admin/settings'),
  });
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [announcementEnabled, setAnnouncementEnabled] = useState(false);
  const [announcementMessage, setAnnouncementMessage] = useState('');
  const [announcementType, setAnnouncementType] = useState('info');
  const [announcementCtaText, setAnnouncementCtaText] = useState('');
  const [announcementCtaUrl, setAnnouncementCtaUrl] = useState('');
  const [announcementDismissible, setAnnouncementDismissible] = useState(true);
  const [announcementStartsAt, setAnnouncementStartsAt] = useState('');
  const [announcementExpiresAt, setAnnouncementExpiresAt] = useState('');
  const [appVersion, setAppVersion] = useState(DEFAULT_SITE_SETTINGS.appVersion);
  const [supportEmail, setSupportEmail] = useState(DEFAULT_SITE_SETTINGS.supportEmail);
  const [footerDescription, setFooterDescription] = useState(DEFAULT_SITE_SETTINGS.footerDescription);
  const [officialSocials, setOfficialSocials] = useState({ ...EMPTY_SOCIALS });
  const [founderSocials, setFounderSocials] = useState({ ...DEFAULT_SITE_SETTINGS.founderSocials });
  const [showOfficialSocials, setShowOfficialSocials] = useState(true);
  const [showFounderSocials, setShowFounderSocials] = useState(true);
  const [saving, setSaving] = useState(false);

  const current = data?.data?.settings;

  useEffect(() => {
    if (current) {
      setMaintenanceMode(Boolean(current.maintenanceMode));
      const ann = normalizeAnnouncement(current.announcement, current.announcementBanner);
      setAnnouncementEnabled(Boolean(ann.enabled));
      setAnnouncementMessage(ann.message || '');
      setAnnouncementType(ann.type || 'info');
      setAnnouncementCtaText(ann.ctaText || '');
      setAnnouncementCtaUrl(ann.ctaUrl || '');
      setAnnouncementDismissible(ann.dismissible !== false);
      setAnnouncementStartsAt(toLocalDateTimeInput(ann.startsAt));
      setAnnouncementExpiresAt(toLocalDateTimeInput(ann.expiresAt));
      setAppVersion(current.appVersion || DEFAULT_SITE_SETTINGS.appVersion);
      setSupportEmail(current.supportEmail ?? DEFAULT_SITE_SETTINGS.supportEmail);
      setFooterDescription(current.footerDescription ?? DEFAULT_SITE_SETTINGS.footerDescription);
      setOfficialSocials({ ...EMPTY_SOCIALS, ...(current.officialSocials || {}) });
      setFounderSocials({ ...EMPTY_SOCIALS, ...DEFAULT_SITE_SETTINGS.founderSocials, ...(current.founderSocials || {}) });
      setShowOfficialSocials(current.socialVisibility?.showOfficialSocials !== false);
      setShowFounderSocials(current.socialVisibility?.showFounderSocials !== false);
    }
  }, [current]);

  const draftAnnouncement = {
    ...DEFAULT_ANNOUNCEMENT,
    enabled: announcementEnabled,
    message: announcementMessage.trim(),
    type: announcementType,
    ctaText: announcementCtaText.trim(),
    ctaUrl: announcementCtaUrl.trim(),
    dismissible: announcementDismissible,
    startsAt: fromLocalDateTimeInput(announcementStartsAt),
    expiresAt: fromLocalDateTimeInput(announcementExpiresAt),
  };

  const previewStatus = getAnnouncementStatusMeta(draftAnnouncement);

  const handleClearAnnouncement = () => {
    setAnnouncementEnabled(false);
    setAnnouncementMessage('');
    setAnnouncementType('info');
    setAnnouncementCtaText('');
    setAnnouncementCtaUrl('');
    setAnnouncementDismissible(true);
    setAnnouncementStartsAt('');
    setAnnouncementExpiresAt('');
  };

  const handleSave = async (e) => {
    e.preventDefault();

    const trimmedMsg = announcementMessage.trim();
    const trimmedCtaText = announcementCtaText.trim();
    const trimmedCtaUrl = announcementCtaUrl.trim();
    const startsIso = fromLocalDateTimeInput(announcementStartsAt);
    const expiresIso = fromLocalDateTimeInput(announcementExpiresAt);

    if (announcementEnabled && !trimmedMsg) {
      toast.error('Please enter an announcement message or disable the banner.');
      return;
    }
    if (trimmedCtaText && !trimmedCtaUrl) {
      toast.error('Please enter an Action URL for your action button.');
      return;
    }
    if (trimmedCtaUrl && !trimmedCtaText) {
      toast.error('Please enter Action Button Text when providing an Action URL.');
      return;
    }
    if (trimmedCtaUrl && !sanitizeAnnouncementUrl(trimmedCtaUrl)) {
      toast.error('Action URL must start with https://, http://, or /');
      return;
    }
    if (startsIso && expiresIso && Date.parse(expiresIso) < Date.parse(startsIso)) {
      toast.error('Expiry date & time must be later than the start date & time.');
      return;
    }

    const announcementPayload = {
      enabled: announcementEnabled,
      message: trimmedMsg,
      type: announcementType,
      ctaText: trimmedCtaText,
      ctaUrl: trimmedCtaUrl,
      dismissible: announcementDismissible,
      startsAt: startsIso,
      expiresAt: expiresIso,
    };

    setSaving(true);
    try {
      await apiRequest('/admin/settings', {
        method: 'PATCH',
        body: {
          maintenanceMode,
          announcementBanner: announcementEnabled ? trimmedMsg : '',
          announcement: announcementPayload,
          appVersion,
          supportEmail,
          footerDescription,
          officialSocials,
          founderSocials,
          socialVisibility: {
            showOfficialSocials,
            showFounderSocials,
          },
        },
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin-settings'] }),
        queryClient.invalidateQueries({ queryKey: ['public-settings'] }),
      ]);
      toast.success('Site settings updated and synced.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Platform &amp; Release Settings</CardTitle>
          <CardDescription>
            Original launch date ({BRAND_INFO.launchDate}) stays fixed. Maintenance mode:{' '}
            {current?.maintenanceMode ? 'Enabled' : 'Disabled'}.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border p-3 bg-muted/30 space-y-1">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={maintenanceMode}
                onChange={(e) => setMaintenanceMode(e.target.checked)}
              />
              Enable Maintenance Mode
            </label>
            <p className="text-xs text-muted-foreground pl-5">
              Displays the maintenance screen to non-admin visitors across public and tool routes while preserving full access for signed-in ADMIN and SUPER_ADMIN accounts.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-app-version" className="text-xs font-medium">
                Current Application Version
              </label>
              <Input
                id="admin-app-version"
                placeholder="1.0.0"
                required
                value={appVersion}
                onChange={(e) => setAppVersion(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="admin-support-email" className="text-xs font-medium">
                Support Email
              </label>
              <Input
                id="admin-support-email"
                type="email"
                placeholder="support@example.com"
                value={supportEmail}
                onChange={(e) => setSupportEmail(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="admin-footer-desc" className="text-xs font-medium">
              Footer Description
            </label>
            <textarea
              id="admin-footer-desc"
              rows={2}
              maxLength={400}
              value={footerDescription}
              onChange={(e) => setFooterDescription(e.target.value)}
              className="w-full rounded-md border border-input bg-background p-2.5 text-sm"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-lg">Global Announcement Banner</CardTitle>
              <CardDescription>
                Displays above the global navigation bar across all public pages and tools without redeployment.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={previewStatus.variant}>{previewStatus.label}</Badge>
              <Button type="button" variant="outline" size="sm" onClick={handleClearAnnouncement}>
                Clear
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={announcementEnabled}
                onChange={(e) => setAnnouncementEnabled(e.target.checked)}
              />
              Enable global announcement banner
            </label>
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={announcementDismissible}
                onChange={(e) => setAnnouncementDismissible(e.target.checked)}
              />
              Allow visitors to dismiss
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-announcement-type" className="text-xs font-medium">
                Announcement Type
              </label>
              <select
                id="admin-announcement-type"
                value={announcementType}
                onChange={(e) => setAnnouncementType(e.target.value)}
                className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
              >
                {ANNOUNCEMENT_TYPES.map((typeKey) => (
                  <option key={typeKey} value={typeKey}>
                    {ANNOUNCEMENT_TYPE_LABELS[typeKey]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="admin-banner" className="text-xs font-medium">
                Announcement Message
              </label>
              <span className="text-[11px] text-muted-foreground">
                {announcementMessage.length}/{ANNOUNCEMENT_MESSAGE_MAX}
              </span>
            </div>
            <textarea
              id="admin-banner"
              rows={2}
              maxLength={ANNOUNCEMENT_MESSAGE_MAX}
              placeholder="e.g., New AI & PDF utilities are live! Explore all 56 tools."
              value={announcementMessage}
              onChange={(e) => setAnnouncementMessage(e.target.value)}
              className="w-full rounded-md border border-input bg-background p-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-announcement-cta-text" className="text-xs font-medium">
                Action Button Text (Optional)
              </label>
              <Input
                id="admin-announcement-cta-text"
                maxLength={ANNOUNCEMENT_CTA_MAX}
                placeholder="e.g., View Tools"
                value={announcementCtaText}
                onChange={(e) => setAnnouncementCtaText(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="admin-announcement-cta-url" className="text-xs font-medium">
                Action URL (Optional)
              </label>
              <Input
                id="admin-announcement-cta-url"
                maxLength={300}
                placeholder="/tools or https://alp-tools.vercel.app/changelog"
                value={announcementCtaUrl}
                onChange={(e) => setAnnouncementCtaUrl(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-announcement-start" className="text-xs font-medium">
                Start Date &amp; Time (Optional)
              </label>
              <Input
                id="admin-announcement-start"
                type="datetime-local"
                value={announcementStartsAt}
                onChange={(e) => setAnnouncementStartsAt(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="admin-announcement-expiry" className="text-xs font-medium">
                Expiry Date &amp; Time (Optional)
              </label>
              <Input
                id="admin-announcement-expiry"
                type="datetime-local"
                value={announcementExpiresAt}
                onChange={(e) => setAnnouncementExpiresAt(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="font-medium text-foreground">Live Banner Preview</span>
              <span>
                {isAnnouncementActive(draftAnnouncement)
                  ? 'Visible right now when saved'
                  : 'Will stay hidden until active & enabled'}
              </span>
            </div>
            <div className="rounded-lg border overflow-hidden bg-background">
              {announcementMessage.trim() ? (
                <AnnouncementBanner previewAnnouncement={draftAnnouncement} previewMode />
              ) : (
                <div className="py-3 px-4 text-xs text-muted-foreground text-center">
                  Enter an announcement message above to preview the live banner appearance.
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <CardTitle className="text-lg">Official ALP Tools Social Accounts</CardTitle>
              <CardDescription>
                Only configured official links render in public footer &amp; brand schema. Leave blank to hide.
              </CardDescription>
            </div>
            <label className="flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={showOfficialSocials}
                onChange={(e) => setShowOfficialSocials(e.target.checked)}
              />
              Visible publicly
            </label>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SOCIAL_PLATFORMS.map((p) => (
            <div key={`official-${p.key}`} className="space-y-1">
              <label htmlFor={`official-${p.key}`} className="text-xs font-medium">
                {p.label}
              </label>
              <Input
                id={`official-${p.key}`}
                placeholder={p.placeholder}
                value={officialSocials[p.key] || ''}
                onChange={(e) =>
                  setOfficialSocials((prev) => ({ ...prev, [p.key]: e.target.value }))
                }
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <CardTitle className="text-lg">Founder Profiles ({BRAND_INFO.founderName})</CardTitle>
              <CardDescription>
                Displayed separately as personal founder profiles on Footer and About Us. Leave blank to hide.
              </CardDescription>
            </div>
            <label className="flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={showFounderSocials}
                onChange={(e) => setShowFounderSocials(e.target.checked)}
              />
              Visible publicly
            </label>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SOCIAL_PLATFORMS.map((p) => (
            <div key={`founder-${p.key}`} className="space-y-1">
              <label htmlFor={`founder-${p.key}`} className="text-xs font-medium">
                {p.label}
              </label>
              <Input
                id={`founder-${p.key}`}
                placeholder={p.placeholder}
                value={founderSocials[p.key] || ''}
                onChange={(e) =>
                  setFounderSocials((prev) => ({ ...prev, [p.key]: e.target.value }))
                }
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Button type="submit" disabled={saving}>
        {saving ? 'Saving Settings...' : 'Save Settings'}
      </Button>
    </form>
  );
}

export function AdminAuditLogsPage() {
  const { data } = useQuery({
    queryKey: ['admin-audit-logs'],
    queryFn: () => apiRequest('/admin/audit-logs'),
  });
  const logs = data?.data?.logs || [];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Audit Logs</h1>
      <Card>
        <CardContent className="pt-4 divide-y text-sm">
          {logs.map((log) => (
            <div key={log._id} className="py-2.5 flex justify-between gap-2">
              <span>
                <strong>{log.action}</strong> ({log.resourceType}:{log.resourceId})
              </span>
              <span className="text-xs text-muted-foreground">
                {new Date(log.createdAt).toLocaleString()}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function AdminSystemHealthPage() {
  const { data } = useQuery({
    queryKey: ['admin-system-health'],
    queryFn: () => apiRequest('/admin/system-health'),
  });
  const health = data?.data;
  const subsystems = health?.subsystems || {};

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">System &amp; Integration Health</h1>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Runtime &amp; Core Status</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>Database: {health?.database || 'unknown'}</p>
          <p>Razorpay Mode: {health?.razorpayMode || 'none'}</p>
          <p>Uptime: {health?.uptimeSeconds ?? 0} seconds</p>
          <p>Node: {health?.nodeVersion || '-'}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Subsystems</CardTitle>
        </CardHeader>
        <CardContent className="divide-y text-sm">
          {Object.entries(subsystems).map(([name, status]) => (
            <div key={name} className="flex items-center justify-between py-2">
              <span className="font-medium capitalize">{name.replace(/([A-Z])/g, ' $1')}</span>
              <Badge variant={status === 'healthy' ? 'default' : 'outline'}>{status}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function AdminPaymentsPage() {
  const { data: payData } = useQuery({
    queryKey: ['admin-payments'],
    queryFn: () => apiRequest('/admin/payments'),
  });
  const { data: subData } = useQuery({
    queryKey: ['admin-subscriptions'],
    queryFn: () => apiRequest('/admin/subscriptions'),
  });
  const payments = payData?.data?.payments || [];
  const subscriptions = subData?.data?.subscriptions || [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Payments &amp; Subscriptions</h1>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Active Subscriptions ({subscriptions.length})</CardTitle>
        </CardHeader>
        <CardContent className="divide-y text-sm">
          {subscriptions.length === 0 ? (
            <p className="py-4 text-muted-foreground">No subscriptions recorded yet.</p>
          ) : (
            subscriptions.map((s) => (
              <div key={s._id} className="flex justify-between py-2.5">
                <span>Plan: <strong>{s.plan}</strong></span>
                <Badge variant="muted">{s.status}</Badge>
              </div>
            ))
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Payment Records ({payments.length})</CardTitle>
        </CardHeader>
        <CardContent className="divide-y text-sm">
          {payments.length === 0 ? (
            <p className="py-4 text-muted-foreground">No payment records yet.</p>
          ) : (
            payments.map((p) => (
              <div key={p._id} className="flex justify-between py-2.5">
                <span>{p.planId} — {p.currency} {(p.amountMinor / 100).toFixed(2)}</span>
                <Badge variant="muted">{p.status}</Badge>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function AdminAdvertisementsPage() {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ['admin-ads'],
    queryFn: () => apiRequest('/admin/advertisements'),
  });
  const ads = data?.data?.advertisements || [];

  const handleToggle = async (ad) => {
    await apiRequest(`/admin/advertisements/${ad._id}`, {
      method: 'PATCH',
      body: { isActive: !ad.isActive },
    });
    queryClient.invalidateQueries({ queryKey: ['admin-ads'] });
    toast.success('Advertisement placement updated.');
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Advertisement Placements</h1>
      <Card>
        <CardContent className="pt-4 divide-y text-sm">
          {ads.length === 0 ? (
            <p className="py-6 text-center text-muted-foreground">
              No advertisement placements configured.
            </p>
          ) : (
            ads.map((ad) => (
              <div key={ad._id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium">{ad.placementKey}</p>
                  <p className="text-xs text-muted-foreground">Slot: {ad.slotId || 'Not set'}</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => handleToggle(ad)}>
                  {ad.isActive ? 'Disable' : 'Enable'}
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
