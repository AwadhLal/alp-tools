import { useQuery } from '@tanstack/react-query';
import { DEFAULT_SITE_SETTINGS, EMPTY_SOCIALS } from '@alp-tools/shared';
import { apiRequest } from '@/services/apiClient';

function buildFallbackSettings() {
  return {
    ...DEFAULT_SITE_SETTINGS,
    officialSocials: { ...EMPTY_SOCIALS, ...DEFAULT_SITE_SETTINGS.officialSocials },
    founderSocials: { ...EMPTY_SOCIALS, ...DEFAULT_SITE_SETTINGS.founderSocials },
    socialVisibility: { ...DEFAULT_SITE_SETTINGS.socialVisibility },
  };
}

export function usePublicSettings() {
  const { data } = useQuery({
    queryKey: ['public-settings'],
    queryFn: () => apiRequest('/site/public-settings'),
    staleTime: 60_000,
    retry: false,
  });

  const remote = data?.data?.settings;
  const fallback = buildFallbackSettings();
  if (!remote) return fallback;

  return {
    ...fallback,
    ...remote,
    officialSocials: { ...fallback.officialSocials, ...(remote.officialSocials || {}) },
    founderSocials: { ...fallback.founderSocials, ...(remote.founderSocials || {}) },
    socialVisibility: { ...fallback.socialVisibility, ...(remote.socialVisibility || {}) },
  };
}
