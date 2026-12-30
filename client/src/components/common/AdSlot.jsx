import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/services/apiClient';
import { useAuthStore } from '@/stores/authStore';

export function AdSlot({ placementKey }) {
  const { user } = useAuthStore();

  const { data } = useQuery({
    queryKey: ['public-ads'],
    queryFn: () => apiRequest('/site/ads'),
    staleTime: 5 * 60 * 1000,
  });

  // Never show ads to paid subscribers
  if (user?.plan === 'PRO' || user?.plan === 'BUSINESS') {
    return null;
  }

  const placement = (data?.data?.placements || []).find(
    (p) => p.placementKey === placementKey
  );

  if (!placement || !placement.slotId) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      className="rounded-lg border bg-muted/30 p-3 text-center text-xs text-muted-foreground"
      data-ad-placement={placement.placementKey}
      data-ad-slot={placement.slotId}
    >
      Sponsored placement ({placement.provider})
    </aside>
  );
}
