import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Eye, EyeOff, Loader2, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { apiRequest, refreshAuthSession } from '@/services/apiClient';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';

const API_BASE = import.meta.env.VITE_API_URL || '/api/v1';

export function resolvePostLoginRoute(user, fromPath) {
  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';
  if (fromPath && (!fromPath.startsWith('/admin') || isAdmin)) {
    return fromPath;
  }
  if (isAdmin) {
    return user?.mfaEnabled ? '/admin' : '/dashboard/security';
  }
  return '/dashboard';
}

function getPasswordStrength(pw) {
  if (!pw) return { score: 0, label: '' };
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (pw.length >= 12) score += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score += 1;
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  return { score, label: labels[score] || 'Weak' };
}

function PasswordStrengthBar({ password }) {
  const { score, label } = getPasswordStrength(password);
  if (!password) return null;
  const colors = ['bg-muted', 'bg-destructive', 'bg-amber-500', 'bg-blue-500', 'bg-emerald-500'];
  return (
    <div className="space-y-1 pt-0.5" aria-live="polite">
      <div className="grid grid-cols-4 gap-1">
        {[1, 2, 3, 4].map((step) => (
          <div
            key={step}
            className={`h-1.5 rounded-full transition-colors ${
              score >= step ? colors[score] : 'bg-muted'
            }`}
          />
        ))}
      </div>
      <p className="text-[11px] text-muted-foreground">
        Password strength: <span className="font-medium text-foreground">{label}</span>
      </p>
    </div>
  );
}

function PasswordInput({ id, value, onChange, placeholder, autoComplete, minLength, required = true }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Input
        id={id}
        type={visible ? 'text' : 'password'}
        required={required}
        minLength={minLength}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="pr-10"
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
      >
        {visible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
      </button>
    </div>
  );
}

function GoogleLogo() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function useGoogleOAuthEnabled() {
  const hasPublicClientId = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);
  const { data } = useQuery({
    queryKey: ['auth-oauth-status'],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/site/integrations-status`);
      if (!res.ok) return null;
      return res.json();
    },
    staleTime: 60_000,
    retry: false,
  });
  return hasPublicClientId && data?.data?.integrations?.oauth === 'configured';
}

function GoogleOAuthBlock({ label = 'Continue with Google' }) {
  const enabled = useGoogleOAuthEnabled();

  return (
    <div className="space-y-2 pt-1">
      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t" />
        <span className="mx-3 text-xs uppercase text-muted-foreground">or</span>
        <div className="flex-grow border-t" />
      </div>

      {enabled ? (
        <a href={`${API_BASE}/auth/google`} className="block">
          <Button type="button" variant="outline" className="w-full gap-2.5">
            <GoogleLogo />
            <span>{label}</span>
          </Button>
        </a>
      ) : (
        <div className="space-y-1.5">
          <Button type="button" variant="outline" className="w-full gap-2.5 opacity-60" disabled>
            <GoogleLogo />
            <span>{label}</span>
          </Button>
          <p className="text-[11px] text-center text-muted-foreground">
            Google Sign-In is currently unavailable because Google OAuth credentials are not configured.
          </p>
        </div>
      )}
    </div>
  );
}

export function LoginPage() {
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mfaChallengeToken, setMfaChallengeToken] = useState(() => searchParams.get('mfaChallenge') || '');
  const [mfaCode, setMfaCode] = useState('');
  const [loading, setLoading] = useState(false);
  const { setSession } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const err = searchParams.get('error');
    if (err) {
      toast.error(`Sign-in failed (${err.replace(/_/g, ' ')})`);
    }
  }, [searchParams]);

  const finishLogin = (data) => {
    setSession({ user: data.user, accessToken: data.accessToken });
    const isAdmin = data.user?.role === 'ADMIN' || data.user?.role === 'SUPER_ADMIN';
    if (isAdmin && !data.user?.mfaEnabled) {
      toast.warning('Administrator accounts must enroll TOTP MFA before accessing the Admin Console.');
    } else {
      toast.success('Welcome back!');
    }
    const dest = resolvePostLoginRoute(data.user, location.state?.from?.pathname);
    navigate(dest, { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      if (res.data?.mfaRequired) {
        setMfaChallengeToken(res.data.mfaChallengeToken);
        toast.info('Enter your 6-digit authenticator code or recovery code.');
        return;
      }
      finishLogin(res.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleMfaVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const trimmed = mfaCode.trim();
      const body = /^\d{6}$/.test(trimmed)
        ? { mfaChallengeToken, code: trimmed }
        : { mfaChallengeToken, recoveryCode: trimmed };
      const res = await apiRequest('/auth/mfa/verify', { method: 'POST', body });
      finishLogin(res.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container max-w-md py-16">
      <Card>
        <CardHeader>
          <h1 className="text-2xl font-semibold leading-none tracking-tight">
            {mfaChallengeToken ? 'Two-Factor Verification' : 'Sign in to ALP Tools'}
          </h1>
          <CardDescription>
            {mfaChallengeToken
              ? 'Enter the 6-digit code from your authenticator app or a one-time recovery code.'
              : 'Access your dashboard, favorites, and saved workspaces.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {mfaChallengeToken ? (
            <form onSubmit={handleMfaVerify} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="mfa-code" className="text-sm font-medium">
                  Authenticator or Recovery Code
                </label>
                <Input
                  id="mfa-code"
                  required
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  placeholder="123456 or RECOVERYCODE"
                  autoComplete="one-time-code"
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {loading ? 'Verifying...' : 'Verify MFA'}
              </Button>
            </form>
          ) : (
            <>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="login-email" className="text-sm font-medium">Email</label>
                  <Input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="login-password" className="text-sm font-medium">Password</label>
                    <Link to="/forgot-password" className="text-xs text-primary hover:underline">
                      Forgot password?
                    </Link>
                  </div>
                  <PasswordInput
                    id="login-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {loading ? 'Signing in...' : 'Sign In'}
                </Button>
              </form>

              <GoogleOAuthBlock label="Continue with Google" />
            </>
          )}

          <p className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="text-primary hover:underline">
              Create account
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const { setSession } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }
    if (!acceptTerms) {
      toast.error('Please accept the Terms & Conditions.');
      return;
    }

    setLoading(true);
    try {
      const res = await apiRequest('/auth/register', {
        method: 'POST',
        body: { name, email, password, confirmPassword, acceptTerms },
      });
      setSession({ user: res.data.user, accessToken: res.data.accessToken });
      toast.success('Account created! Check your email for verification.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container max-w-md py-16">
      <Card>
        <CardHeader>
          <h1 className="text-2xl font-semibold leading-none tracking-tight">Create your ALP Tools account</h1>
          <CardDescription>Save favorite tools, manage sessions, and track usage.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="reg-name" className="text-sm font-medium">Full Name</label>
              <Input
                id="reg-name"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                autoComplete="name"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="reg-email" className="text-sm font-medium">Email</label>
              <Input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="reg-pw" className="text-sm font-medium">Password (min 8 chars)</label>
              <PasswordInput
                id="reg-pw"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
              />
              <PasswordStrengthBar password={password} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="reg-pw2" className="text-sm font-medium">Confirm Password</label>
              <PasswordInput
                id="reg-pw2"
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
              />
            </div>
            <label className="flex items-start gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                I agree to the{' '}
                <Link to="/terms-and-conditions" className="text-primary hover:underline">
                  Terms &amp; Conditions
                </Link>{' '}
                and{' '}
                <Link to="/privacy-policy" className="text-primary hover:underline">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>

          <GoogleOAuthBlock label="Sign up with Google" />

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link to="/login" className="text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('verifying');
  const [message, setMessage] = useState('Verifying your email...');
  const [resendEmail, setResendEmail] = useState('');
  const [resending, setResending] = useState(false);
  const token = searchParams.get('token');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Missing verification token.');
      return;
    }

    apiRequest('/auth/verify-email', { method: 'POST', body: { token } })
      .then(() => {
        setStatus('success');
        setMessage('Your email has been verified successfully.');
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err.message || 'Verification failed.');
      });
  }, [token]);

  const handleResend = async (e) => {
    e.preventDefault();
    setResending(true);
    try {
      await apiRequest('/auth/resend-verification', {
        method: 'POST',
        body: { email: resendEmail },
      });
      toast.success('If an unverified account exists, a new verification email was sent.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="container max-w-md py-16">
      <Card>
        <CardHeader>
          <h1 className="text-2xl font-semibold leading-none tracking-tight">Email Verification</h1>
          <CardDescription>{message}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {status === 'error' && (
            <form onSubmit={handleResend} className="space-y-3 border-t pt-4">
              <p className="text-xs text-muted-foreground">Need a fresh verification link?</p>
              <Input
                type="email"
                required
                value={resendEmail}
                onChange={(e) => setResendEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Email for verification link"
              />
              <Button type="submit" variant="outline" className="w-full" disabled={resending}>
                {resending ? 'Sending...' : 'Resend Verification Email'}
              </Button>
            </form>
          )}
          {status !== 'verifying' && (
            <Link to="/login" className="block">
              <Button className="w-full">Continue to Login</Button>
            </Link>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiRequest('/auth/forgot-password', { method: 'POST', body: { email } });
      setSent(true);
      toast.success('If an account exists, a reset link has been sent.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container max-w-md py-16">
      <Card>
        <CardHeader>
          <h1 className="text-2xl font-semibold leading-none tracking-tight">Forgot Password</h1>
          <CardDescription>
            Enter your email address to receive a one-time password reset link.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {sent ? (
            <p className="text-sm text-muted-foreground">
              Check your inbox for the reset link. It expires in 1 hour.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="forgot-email" className="text-sm font-medium">Email</label>
                <Input
                  id="forgot-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {loading ? 'Sending...' : 'Send Reset Link'}
              </Button>
            </form>
          )}
          <p className="text-center text-sm text-muted-foreground">
            Remembered it?{' '}
            <Link to="/login" className="text-primary hover:underline">
              Back to Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: { token, newPassword },
      });
      toast.success('Password reset successful. Please log in.');
      navigate('/login');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container max-w-md py-16">
      <Card>
        <CardHeader>
          <h1 className="text-2xl font-semibold leading-none tracking-tight">Reset Password</h1>
          <CardDescription>Choose a new password for your account.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!token && (
            <div className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-xs text-destructive">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>Missing password reset token. Open the link from your email again.</span>
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="reset-pw" className="text-sm font-medium">New Password (min 8 chars)</label>
              <PasswordInput
                id="reset-pw"
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
              />
              <PasswordStrengthBar password={newPassword} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="reset-pw2" className="text-sm font-medium">Confirm Password</label>
              <PasswordInput
                id="reset-pw2"
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading || !token}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? 'Resetting...' : 'Reset Password'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export function OAuthCallbackPage() {
  const navigate = useNavigate();

  useEffect(() => {
    refreshAuthSession().then((token) => {
      if (token) {
        const user = useAuthStore.getState().user;
        navigate(resolvePostLoginRoute(user), { replace: true });
      } else {
        navigate('/login?error=oauth_session_failed', { replace: true });
      }
    });
  }, [navigate]);

  return (
    <div className="container py-16 text-center text-sm text-muted-foreground">
      Completing sign-in...
    </div>
  );
}
