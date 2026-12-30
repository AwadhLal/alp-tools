import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';

export function AiPrivacyConsent({ consented, onConsentChange }) {
  const { user } = useAuthStore();

  return (
    <div className="rounded-lg border bg-muted/40 p-4 space-y-2 text-xs">
      <div className="flex items-center gap-2 font-semibold text-foreground">
        <ShieldAlert className="h-4 w-4 text-primary" aria-hidden="true" />
        <span>AI Processing Privacy Notice</span>
      </div>
      <p className="text-muted-foreground">
        Submitting this form sends only the text you enter above to the configured Gemini AI
        provider through our backend API. Do not include passwords, bank details, or unrelated
        personal data.
      </p>
      {!user ? (
        <p className="text-foreground">
          Please{' '}
          <Link to="/login" className="text-primary font-medium hover:underline">
            sign in
          </Link>{' '}
          to use AI tools and track your daily quota.
        </p>
      ) : (
        <label className="flex items-center gap-2 text-foreground cursor-pointer">
          <input
            type="checkbox"
            checked={consented}
            onChange={(e) => onConsentChange(e.target.checked)}
          />
          <span>I understand and consent to sending this input for AI processing.</span>
        </label>
      )}
    </div>
  );
}
