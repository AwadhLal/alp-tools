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

export const DEFAULT_SITE_SETTINGS = Object.freeze({
  maintenanceMode: false,
  announcementBanner: '',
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
