import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Trash2, Download, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { getActiveTools } from '@alp-tools/shared';
import { apiRequest } from '@/services/apiClient';
import { useAuthStore } from '@/stores/authStore';
import { useThemeStore } from '@/stores/themeStore';
import { downloadBlob } from '@/utils/fileHelpers';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const TOOL_MAP = Object.fromEntries(getActiveTools().map((t) => [t.id, t]));

export function DashboardOverviewPage() {
  const { user } = useAuthStore();
  const { data: favData } = useQuery({
    queryKey: ['favorites'],
    queryFn: () => apiRequest('/favorites'),
  });
  const { data: histData } = useQuery({
    queryKey: ['history'],
    queryFn: () => apiRequest('/history?limit=5'),
  });
  const { data: aiUsageData } = useQuery({
    queryKey: ['ai-usage'],
    queryFn: () => apiRequest('/ai/usage'),
    retry: false,
  });

  const favorites = favData?.data?.favorites || [];
  const history = histData?.data?.history || [];
  const aiUsage = aiUsageData?.data;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Welcome, {user?.name}</h1>
        <div className="text-sm text-muted-foreground">
          Plan: <Badge variant="muted">{user?.plan || 'FREE'}</Badge> • Email:{' '}
          {user?.emailVerified ? (
            <Badge>Verified</Badge>
          ) : (
            <Badge variant="outline">Unverified</Badge>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader>
            <CardDescription>Favorite Tools</CardDescription>
            <CardTitle className="text-2xl">{favorites.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Recent Tool Runs</CardDescription>
            <CardTitle className="text-2xl">{history.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>AI Requests Today</CardDescription>
            <CardTitle className="text-2xl">
              {aiUsage ? `${aiUsage.used} / ${aiUsage.limit}` : '0 / 15'}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Subscription Plan</CardDescription>
            <CardTitle className="text-2xl">{user?.plan || 'FREE'}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Tool Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {history.length > 0 ? (
            <ul className="space-y-2 text-sm">
              {history.map((item) => {
                const tool = TOOL_MAP[item.toolId];
                return (
                  <li key={item.id} className="flex items-center justify-between border-b pb-2">
                    <span>{tool ? tool.name : item.toolId}</span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              No recent activity yet.{' '}
              <Link to="/tools" className="text-primary hover:underline">
                Explore tools
              </Link>
              .
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function DashboardFavoritesPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['favorites'],
    queryFn: () => apiRequest('/favorites'),
  });

  const favorites = data?.data?.favorites || [];

  const handleRemove = async (toolId) => {
    try {
      await apiRequest(`/favorites/${toolId}`, { method: 'DELETE' });
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      toast.success('Removed from favorites.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Favorite Tools</h1>
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading favorites...</p>
      ) : favorites.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {favorites.map((fav) => {
            const tool = TOOL_MAP[fav.toolId];
            return (
              <Card key={fav.id}>
                <CardHeader className="flex flex-row items-start justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">
                      {tool ? (
                        <Link to={`/tools/${tool.category}/${tool.slug}`} className="hover:underline">
                          {tool.name}
                        </Link>
                      ) : (
                        fav.toolId
                      )}
                    </CardTitle>
                    {tool && <CardDescription>{tool.description}</CardDescription>}
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => handleRemove(fav.toolId)}
                    aria-label={`Remove ${fav.toolId}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            You have no favorite tools yet.
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export function DashboardHistoryPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['history'],
    queryFn: () => apiRequest('/history'),
  });
  const history = data?.data?.history || [];

  const handleClearAll = async () => {
    await apiRequest('/history', { method: 'DELETE' });
    queryClient.invalidateQueries({ queryKey: ['history'] });
    toast.success('History cleared.');
  };

  const handleDeleteOne = async (id) => {
    await apiRequest(`/history/${id}`, { method: 'DELETE' });
    queryClient.invalidateQueries({ queryKey: ['history'] });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Tool Usage History</h1>
        {history.length > 0 && (
          <Button variant="outline" size="sm" onClick={handleClearAll}>
            Clear All
          </Button>
        )}
      </div>
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading history...</p>
      ) : history.length > 0 ? (
        <Card>
          <CardContent className="divide-y pt-4">
            {history.map((item) => {
              const tool = TOOL_MAP[item.toolId];
              return (
                <div key={item.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-medium">{tool ? tool.name : item.toolId}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.processingMode} • {item.status} •{' '}
                      {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => handleDeleteOne(item.id)}
                    aria-label="Delete history entry"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              );
            })}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            No recorded tool runs yet. Raw tool inputs and outputs are never stored.
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export function DashboardProfilePage() {
  const { user, setUser } = useAuthStore();
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiRequest('/users/me', { method: 'PATCH', body: { name } });
      setUser(res.data.user);
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async () => {
    try {
      const res = await apiRequest('/users/me/export');
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
      downloadBlob(blob, 'alp-tools-account-export.json');
      toast.success('Account data exported.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Profile &amp; Data Export</h1>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Personal Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4 max-w-md">
            <div className="space-y-1.5">
              <label htmlFor="prof-name" className="text-sm font-medium">Full Name</label>
              <Input
                id="prof-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Email</label>
              <Input value={user?.email || ''} disabled />
            </div>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Profile'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Export Your Data</CardTitle>
          <CardDescription>
            Download a JSON archive of your profile, favorite tools, usage history, and
            notifications.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4" /> Export Account Data (JSON)
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export function DashboardSecurityPage() {
  const queryClient = useQueryClient();
  const { user, clearSession, setSession } = useAuthStore();
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const [mfaSetup, setMfaSetup] = useState(null);
  const [mfaConfirmCode, setMfaConfirmCode] = useState('');
  const [recoveryCodes, setRecoveryCodes] = useState([]);

  const handleEnrollMfa = async () => {
    try {
      const res = await apiRequest('/auth/mfa/enroll', { method: 'POST' });
      setMfaSetup(res.data);
      setRecoveryCodes([]);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleConfirmMfa = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/auth/mfa/confirm', {
        method: 'POST',
        body: { code: mfaConfirmCode.trim() },
      });
      setSession({ user: res.data.user, accessToken: res.data.accessToken });
      setRecoveryCodes(res.data.recoveryCodes || []);
      setMfaSetup(null);
      setMfaConfirmCode('');
      toast.success('Two-factor authentication enabled!');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const { data: sessionsData } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => apiRequest('/auth/sessions'),
  });
  const sessions = sessionsData?.data?.sessions || [];

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/auth/change-password', {
        method: 'POST',
        body: { currentPassword, newPassword },
      });
      useAuthStore.getState().setSession({
        user: useAuthStore.getState().user,
        accessToken: res.data.accessToken,
      });
      setCurrentPassword('');
      setNewPassword('');
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
      toast.success('Password updated and other sessions revoked.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRevokeSession = async (id) => {
    await apiRequest(`/auth/sessions/${id}`, { method: 'DELETE' });
    queryClient.invalidateQueries({ queryKey: ['sessions'] });
    toast.success('Session revoked.');
  };

  const handleLogoutAll = async () => {
    await apiRequest('/auth/logout-all', { method: 'POST' });
    clearSession();
    navigate('/login');
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/users/me', {
        method: 'DELETE',
        body: { password: deletePassword },
      });
      clearSession();
      toast.success('Account deleted.');
      navigate('/');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Security &amp; Sessions</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            Two-Factor Authentication (TOTP MFA){' '}
            {user?.mfaEnabled ? <Badge>Enabled</Badge> : <Badge variant="outline">Not Enrolled</Badge>}
          </CardTitle>
          <CardDescription>
            Protect your account with an authenticator app. Mandatory for ADMIN and SUPER_ADMIN accounts.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!user?.mfaEnabled && !mfaSetup && (
            <Button type="button" onClick={handleEnrollMfa}>
              Set Up Authenticator MFA
            </Button>
          )}
          {mfaSetup && (
            <form onSubmit={handleConfirmMfa} className="space-y-3 max-w-md">
              <p className="text-xs text-muted-foreground">
                Add this secret key to your authenticator app: <code className="font-mono font-semibold">{mfaSetup.secret}</code>
              </p>
              <Input
                required
                pattern="\d{6}"
                placeholder="Enter 6-digit code to confirm"
                value={mfaConfirmCode}
                onChange={(e) => setMfaConfirmCode(e.target.value)}
              />
              <Button type="submit">Verify &amp; Enable MFA</Button>
            </form>
          )}
          {recoveryCodes.length > 0 && (
            <div className="rounded border bg-muted p-3 space-y-2 text-xs">
              <p className="font-semibold">Save these one-time recovery codes securely (shown once):</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono">
                {recoveryCodes.map((c) => (
                  <span key={c} className="rounded bg-background px-2 py-1 border">{c}</span>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Change Password</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="space-y-3 max-w-md">
            <Input
              type="password"
              placeholder="Current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <Input
              type="password"
              placeholder="New password (min 8 chars)"
              minLength={8}
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <Button type="submit">Update Password</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg">Active Sessions ({sessions.length})</CardTitle>
            <CardDescription>Revoke individual devices or log out everywhere.</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogoutAll}>
            <LogOut className="h-4 w-4" /> Logout All
          </Button>
        </CardHeader>
        <CardContent className="space-y-2">
          {sessions.map((s) => (
            <div key={s.id} className="flex items-center justify-between rounded border p-3 text-sm">
              <div>
                <p className="font-medium truncate max-w-md">{s.deviceLabel}</p>
                <p className="text-xs text-muted-foreground">
                  Last used: {new Date(s.lastUsedAt).toLocaleString()}
                </p>
              </div>
              <Button size="sm" variant="ghost" onClick={() => handleRevokeSession(s.id)}>
                Revoke
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="border-destructive/40">
        <CardHeader>
          <CardTitle className="text-lg text-destructive">Delete Account</CardTitle>
          <CardDescription>
            Permanently remove your account, favorites, and history. This cannot be undone.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleDeleteAccount} className="flex flex-col sm:flex-row gap-3 max-w-md">
            <Input
              type="password"
              placeholder="Confirm password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
            />
            <Button type="submit" variant="destructive">
              Delete Account
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export function DashboardSettingsPage() {
  const { user, setUser } = useAuthStore();
  const { setTheme } = useThemeStore();
  const { i18n } = useTranslation();
  const [themePref, setThemePref] = useState(user?.preferences?.theme || 'system');
  const [langPref, setLangPref] = useState(user?.preferences?.language || 'en');

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/users/me/preferences', {
        method: 'PATCH',
        body: { theme: themePref, language: langPref },
      });
      setUser(res.data.user);
      if (themePref === 'light' || themePref === 'dark') setTheme(themePref);
      i18n.changeLanguage(langPref);
      toast.success('Preferences saved.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle className="text-lg">Preferences</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="pref-theme" className="text-sm font-medium">Theme</label>
            <select
              id="pref-theme"
              value={themePref}
              onChange={(e) => setThemePref(e.target.value)}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="pref-lang" className="text-sm font-medium">Language</label>
            <select
              id="pref-lang"
              value={langPref}
              onChange={(e) => setLangPref(e.target.value)}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी (Hindi)</option>
            </select>
          </div>
          <Button type="submit">Save Preferences</Button>
        </form>
      </CardContent>
    </Card>
  );
}

export function DashboardSubscriptionPage() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const { data: subData } = useQuery({
    queryKey: ['my-subscription'],
    queryFn: () => apiRequest('/subscriptions/me'),
  });
  const { data: histData } = useQuery({
    queryKey: ['payment-history'],
    queryFn: () => apiRequest('/payments/history'),
  });

  const sub = subData?.data?.subscription;
  const payments = histData?.data?.payments || [];

  const handleCancel = async () => {
    try {
      await apiRequest('/subscriptions/cancel', { method: 'POST' });
      queryClient.invalidateQueries({ queryKey: ['my-subscription'] });
      toast.success('Subscription will cancel at period end.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg">Subscription</CardTitle>
            <CardDescription>
              Current Plan: <strong>{sub?.plan || user?.plan || 'FREE'}</strong>
              {sub?.currentPeriodEnd
                ? ` • Valid until ${new Date(sub.currentPeriodEnd).toLocaleDateString()}`
                : ''}
              {sub?.cancelAtPeriodEnd ? ' (Cancels at period end)' : ''}
            </CardDescription>
          </div>
          {sub?.plan && sub.plan !== 'FREE' && !sub.cancelAtPeriodEnd && (
            <Button variant="outline" size="sm" onClick={handleCancel}>
              Cancel Renewal
            </Button>
          )}
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Payment History</CardTitle>
        </CardHeader>
        <CardContent className="divide-y text-sm">
          {payments.length === 0 ? (
            <p className="py-4 text-muted-foreground">No payments recorded yet.</p>
          ) : (
            payments.map((p) => (
              <div key={p._id} className="flex justify-between py-2.5">
                <span>
                  {p.planId} — {p.currency} {(p.amountMinor / 100).toFixed(2)}
                </span>
                <Badge variant="muted">{p.status}</Badge>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function DashboardNotificationsPage() {
  const { data } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => apiRequest('/notifications'),
  });
  const notifications = data?.data?.notifications || [];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
      {notifications.length > 0 ? (
        <div className="space-y-2">
          {notifications.map((n) => (
            <Card key={n.id}>
              <CardHeader>
                <CardTitle className="text-base">{n.title}</CardTitle>
                <CardDescription>{n.message}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            No notifications yet.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
