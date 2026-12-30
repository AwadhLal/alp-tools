import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Megaphone,
  PartyPopper,
  Wrench,
  X,
} from 'lucide-react';
import {
  getAnnouncementDismissKey,
  isAnnouncementActive,
  normalizeAnnouncement,
  sanitizeAnnouncementUrl,
} from '@alp-tools/shared';
import { usePublicSettings } from '@/hooks/usePublicSettings';
import { cn } from '@/lib/utils';

const BANNER_STYLES = {
  info: {
    container:
      'bg-[#2563EB] text-white border-b border-blue-700/40 dark:bg-blue-700 dark:text-white dark:border-blue-500/30',
    cta: 'bg-white text-[#1E40AF] hover:bg-blue-50 focus-visible:ring-white',
    dismiss: 'text-white/85 hover:text-white hover:bg-white/15 focus-visible:ring-white',
    Icon: Megaphone,
  },
  success: {
    container:
      'bg-emerald-600 text-white border-b border-emerald-700/40 dark:bg-emerald-700 dark:text-white dark:border-emerald-500/30',
    cta: 'bg-white text-emerald-800 hover:bg-emerald-50 focus-visible:ring-white',
    dismiss: 'text-white/85 hover:text-white hover:bg-white/15 focus-visible:ring-white',
    Icon: CheckCircle2,
  },
  warning: {
    container:
      'bg-amber-400 text-slate-950 border-b border-amber-500/50 dark:bg-amber-500 dark:text-slate-950',
    cta: 'bg-slate-950 text-white hover:bg-slate-800 focus-visible:ring-slate-950',
    dismiss: 'text-slate-900/80 hover:text-slate-950 hover:bg-slate-950/10 focus-visible:ring-slate-950',
    Icon: AlertTriangle,
  },
  maintenance: {
    container:
      'bg-[#0F172A] text-slate-50 border-b border-amber-400/40 dark:bg-slate-900 dark:text-slate-50',
    cta: 'bg-amber-400 text-slate-950 hover:bg-amber-300 focus-visible:ring-amber-300',
    dismiss: 'text-slate-300 hover:text-white hover:bg-white/15 focus-visible:ring-white',
    Icon: Wrench,
  },
  celebration: {
    container:
      'bg-gradient-to-r from-[#2563EB] via-indigo-600 to-violet-600 text-white border-b border-indigo-400/30',
    cta: 'bg-white text-indigo-700 hover:bg-indigo-50 focus-visible:ring-white',
    dismiss: 'text-white/85 hover:text-white hover:bg-white/15 focus-visible:ring-white',
    Icon: PartyPopper,
  },
};

function readDismissedState(key) {
  if (!key || typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

export function AnnouncementBanner({ previewAnnouncement = null, previewMode = false, className = '' }) {
  const settings = usePublicSettings();
  const announcement = previewMode
    ? normalizeAnnouncement(previewAnnouncement)
    : settings.announcement;

  const dismissKey = previewMode ? '' : getAnnouncementDismissKey(announcement);
  const [dismissed, setDismissed] = useState(() => (previewMode ? false : readDismissedState(dismissKey)));

  useEffect(() => {
    if (previewMode) {
      setDismissed(false);
      return;
    }
    setDismissed(readDismissedState(dismissKey));
  }, [dismissKey, previewMode, announcement.message, announcement.type]);

  const shouldRender = previewMode
    ? Boolean(String(announcement?.message || '').trim())
    : isAnnouncementActive(announcement);

  if (!shouldRender || (announcement.dismissible && dismissed)) {
    return null;
  }

  const style = BANNER_STYLES[announcement.type] || BANNER_STYLES.info;
  const Icon = style.Icon;
  const safeHref = sanitizeAnnouncementUrl(announcement.ctaUrl);
  const hasCta = Boolean(announcement.ctaText && safeHref);
  const isInternalLink = hasCta && safeHref.startsWith('/');

  const handleDismiss = () => {
    setDismissed(true);
    if (!previewMode && dismissKey && typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(dismissKey, '1');
      } catch {
        // Ignore storage errors in restricted browsing contexts
      }
    }
  };

  return (
    <div
      role="region"
      aria-label="Site announcement"
      data-testid={previewMode ? 'announcement-preview' : 'announcement-banner'}
      className={cn('relative z-50 w-full text-xs sm:text-sm', style.container, className)}
    >
      <div className="container py-2.5 flex items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 text-center sm:text-left min-w-0">
          <span className="inline-flex items-center gap-1.5 min-w-0">
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="font-medium leading-snug break-words">{announcement.message}</span>
          </span>

          {hasCta && (
            isInternalLink ? (
              <Link
                to={safeHref}
                className={cn(
                  'inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-semibold transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2',
                  style.cta
                )}
              >
                <span>{announcement.ctaText}</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            ) : (
              <a
                href={safeHref}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  'inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-semibold transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2',
                  style.cta
                )}
              >
                <span>{announcement.ctaText}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )
          )}
        </div>

        {announcement.dismissible && (
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss announcement"
            className={cn(
              'rounded-md p-1 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2',
              style.dismiss
            )}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
