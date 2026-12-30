export const BRAND_INFO = Object.freeze({
  name: 'ALP Tools',
  tagline: 'One Platform. Every Digital Need.',
  founderName: 'Awadh Lal',
  launchDate: 'December 31, 2026',
  launchDateIso: '2026-12-31',
  initialVersion: '1.0.0',
  countryOfOrigin: 'India',
  websiteUrl: 'https://alp-tools.vercel.app/',
  defaultFooterDescription:
    'Access powerful online tools for PDFs, images, documents, calculations, development, business, and AI — all in one place.',
  defaultSupportEmail: 'awadhpatel177@gmail.com',
});

export const SOCIAL_PLATFORMS = [
  { key: 'github', label: 'GitHub', placeholder: 'https://github.com/username', kind: 'url' },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/username', kind: 'url' },
  { key: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/@channel', kind: 'url' },
  { key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/handle', kind: 'url' },
  { key: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/page-or-profile', kind: 'url' },
  { key: 'x', label: 'X (Twitter)', placeholder: 'https://x.com/handle', kind: 'url' },
  { key: 'email', label: 'Email', placeholder: 'name@example.com', kind: 'email' },
  { key: 'whatsapp', label: 'WhatsApp', placeholder: 'https://wa.me/916202340366', kind: 'whatsapp' },
];

export const EMPTY_SOCIALS = Object.freeze({
  github: '',
  linkedin: '',
  youtube: '',
  instagram: '',
  facebook: '',
  x: '',
  email: '',
  whatsapp: '',
});

export const DEFAULT_FOUNDER_SOCIALS = Object.freeze({
  github: 'https://github.com/awadhlal',
  linkedin: 'https://linkedin.com/in/awadhlal',
  youtube: 'https://youtube.com/@awadh_patel_alp',
  instagram: 'https://instagram.com/awadhpatel76',
  facebook: '',
  x: 'https://x.com/AwadhLalPatel',
  email: 'awadhpatel177@gmail.com',
  whatsapp: 'https://wa.me/916202340366',
});

export const ANNOUNCEMENT_TYPES = Object.freeze([
  'info',
  'success',
  'warning',
  'maintenance',
  'celebration',
]);

export const ANNOUNCEMENT_TYPE_LABELS = Object.freeze({
  info: 'Information',
  success: 'Success',
  warning: 'Warning',
  maintenance: 'Maintenance',
  celebration: 'Celebration',
});

export const ANNOUNCEMENT_MESSAGE_MAX = 280;
export const ANNOUNCEMENT_CTA_MAX = 40;

export const DEFAULT_ANNOUNCEMENT = Object.freeze({
  enabled: false,
  message: '',
  type: 'info',
  ctaText: '',
  ctaUrl: '',
  dismissible: true,
  startsAt: '',
  expiresAt: '',
  updatedAt: '',
});

export const DEFAULT_SITE_SETTINGS = Object.freeze({
  maintenanceMode: false,
  announcementBanner: '',
  announcement: { ...DEFAULT_ANNOUNCEMENT },
  appVersion: BRAND_INFO.initialVersion,
  footerDescription: BRAND_INFO.defaultFooterDescription,
  supportEmail: BRAND_INFO.defaultSupportEmail,
  officialSocials: { ...EMPTY_SOCIALS },
  founderSocials: { ...DEFAULT_FOUNDER_SOCIALS },
  socialVisibility: {
    showOfficialSocials: true,
    showFounderSocials: true,
  },
});

function sanitizeIsoDateString(rawValue) {
  const val = String(rawValue || '').trim();
  if (!val) return '';
  const ts = Date.parse(val);
  if (Number.isNaN(ts)) return '';
  return new Date(ts).toISOString();
}

export function sanitizeAnnouncementUrl(rawValue) {
  const val = String(rawValue || '').trim();
  if (!val) return '';
  if (/[\u0000-\u001F\u007F]/.test(val)) return '';
  if (val.startsWith('/')) {
    if (val.startsWith('//') || /\s/.test(val)) return '';
    try {
      const parsed = new URL(val, 'https://alp-tools.invalid');
      return parsed.origin === 'https://alp-tools.invalid' ? `${parsed.pathname}${parsed.search}${parsed.hash}` : '';
    } catch {
      return '';
    }
  }
  try {
    const parsed = new URL(val);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function normalizeAnnouncement(rawAnnouncement, legacyBanner = '') {
  const legacyText = String(legacyBanner || '').trim().slice(0, ANNOUNCEMENT_MESSAGE_MAX);
  if (rawAnnouncement && typeof rawAnnouncement === 'object') {
    const message = String(rawAnnouncement.message ?? legacyText ?? '')
      .trim()
      .slice(0, ANNOUNCEMENT_MESSAGE_MAX);
    const ctaUrl = sanitizeAnnouncementUrl(rawAnnouncement.ctaUrl ?? '');
    const ctaText = ctaUrl
      ? String(rawAnnouncement.ctaText ?? '').trim().slice(0, ANNOUNCEMENT_CTA_MAX)
      : '';
    return {
      enabled: typeof rawAnnouncement.enabled === 'boolean' ? rawAnnouncement.enabled : Boolean(message),
      message,
      type: ANNOUNCEMENT_TYPES.includes(rawAnnouncement.type) ? rawAnnouncement.type : 'info',
      ctaText,
      ctaUrl,
      dismissible: rawAnnouncement.dismissible !== false,
      startsAt: sanitizeIsoDateString(rawAnnouncement.startsAt),
      expiresAt: sanitizeIsoDateString(rawAnnouncement.expiresAt),
      updatedAt: sanitizeIsoDateString(rawAnnouncement.updatedAt),
    };
  }
  return {
    ...DEFAULT_ANNOUNCEMENT,
    enabled: Boolean(legacyText),
    message: legacyText,
  };
}

export function isAnnouncementActive(announcement, now = new Date()) {
  if (!announcement || !announcement.enabled) return false;
  if (!String(announcement.message || '').trim()) return false;

  const nowMs = now instanceof Date ? now.getTime() : new Date(now).getTime();
  if (Number.isNaN(nowMs)) return false;

  if (announcement.startsAt) {
    const startMs = Date.parse(announcement.startsAt);
    if (!Number.isNaN(startMs) && nowMs < startMs) return false;
  }

  if (announcement.expiresAt) {
    const endMs = Date.parse(announcement.expiresAt);
    if (!Number.isNaN(endMs) && nowMs > endMs) return false;
  }

  return true;
}

export function getAnnouncementDismissKey(announcement) {
  if (!announcement) return '';
  const updated = announcement.updatedAt || 'v1';
  const type = announcement.type || 'info';
  const msg = String(announcement.message || '').trim();
  const ctaText = String(announcement.ctaText || '').trim();
  const ctaUrl = String(announcement.ctaUrl || '').trim();
  return `alp-announcement-dismissed:${updated}:${type}:${msg}:${ctaText}:${ctaUrl}`;
}

export function normalizeSocialHref(key, rawValue) {
  const val = String(rawValue || '').trim();
  if (!val) return '';
  if (key === 'email') {
    const clean = val.replace(/^mailto:/i, '').trim();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean) ? `mailto:${clean}` : '';
  }
  if (key === 'whatsapp') {
    if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(val)) return val;
    const digits = val.replace(/[^\d]/g, '');
    return digits.length >= 8 && digits.length <= 15 ? `https://wa.me/${digits}` : '';
  }
  try {
    const parsed = new URL(val);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}
