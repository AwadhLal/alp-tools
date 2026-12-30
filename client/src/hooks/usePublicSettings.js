import { useQuery } from '@tanstack/react-query';
import {
  DEFAULT_ANNOUNCEMENT,
  DEFAULT_SITE_SETTINGS,
  EMPTY_SOCIALS,
  normalizeAnnouncement,
} from '@alp-tools/shared';
import { apiRequest } from '@/services/apiClient';

function buildFallbackSettings() {
  return {
    ...DEFAULT_SITE_SETTINGS,
    announcement: { ...DEFAULT_ANNOUNCEMENT },
    officialSocials: { ...EMPTY_SOCIALS, ...DEFAULT_SITE_SETTINGS.officialSocials },
    founderSocials: { ...EMPTY_SOCIALS, ...DEFAULT_SITE_SETTINGS.founderSocials },
    socialVisibility: { ...DEFAULT_SITE_SETTINGS.socialVisibility },
  };
}

export function usePublicSettings() {
  const { data } = useQuery({
    queryKey: ['public-settings'],
    queryFn: () => apiRequest('/site/public-settings'),
    staleTime: 30_000,
    retry: false,
  });

  const remote = data?.data?.settings;
  const fallback = buildFallbackSettings();
  if (!remote) return fallback;

  const announcement = normalizeAnnouncement(remote.announcement, remote.announcementBanner);

  return {
    ...fallback,
    ...remote,
    announcement,
    announcementBanner: announcement.enabled ? announcement.message : '',
    officialSocials: { ...fallback.officialSocials, ...(remote.officialSocials || {}) },
    founderSocials: { ...fallback.founderSocials, ...(remote.founderSocials || {}) },
    socialVisibility: { ...fallback.socialVisibility, ...(remote.socialVisibility || {}) },
  };
}
