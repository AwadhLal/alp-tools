import {
  DEFAULT_ANNOUNCEMENT,
  DEFAULT_SITE_SETTINGS,
  EMPTY_SOCIALS,
  normalizeAnnouncement,
} from '@alp-tools/shared';
import { isDatabaseReady } from '../config/db.js';
import { SiteSetting } from '../models/SiteSetting.js';

export function buildDefaultSiteSettings() {
  return {
    maintenanceMode: DEFAULT_SITE_SETTINGS.maintenanceMode,
    announcementBanner: DEFAULT_SITE_SETTINGS.announcementBanner,
    announcement: { ...DEFAULT_ANNOUNCEMENT },
    appVersion: DEFAULT_SITE_SETTINGS.appVersion,
    footerDescription: DEFAULT_SITE_SETTINGS.footerDescription,
    supportEmail: DEFAULT_SITE_SETTINGS.supportEmail,
    officialSocials: { ...EMPTY_SOCIALS, ...DEFAULT_SITE_SETTINGS.officialSocials },
    founderSocials: { ...EMPTY_SOCIALS, ...DEFAULT_SITE_SETTINGS.founderSocials },
    socialVisibility: { ...DEFAULT_SITE_SETTINGS.socialVisibility },
  };
}

export async function loadResolvedSiteSettings() {
  const settings = buildDefaultSiteSettings();
  if (!isDatabaseReady()) {
    return settings;
  }

  const rows = await SiteSetting.find();
  let rawBanner = '';
  let rawAnnouncement = null;

  for (const row of rows) {
    if (row.key === 'officialSocials' || row.key === 'founderSocials') {
      settings[row.key] = { ...settings[row.key], ...(row.value || {}) };
    } else if (row.key === 'socialVisibility') {
      settings.socialVisibility = { ...settings.socialVisibility, ...(row.value || {}) };
    } else if (row.key === 'announcementBanner') {
      rawBanner = typeof row.value === 'string' ? row.value : '';
    } else if (row.key === 'announcement') {
      rawAnnouncement = row.value;
    } else if (row.value !== undefined) {
      settings[row.key] = row.value;
    }
  }

  settings.announcement = normalizeAnnouncement(rawAnnouncement, rawBanner);
  settings.announcementBanner = settings.announcement.enabled ? settings.announcement.message : '';
  return settings;
}
