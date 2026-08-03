import { useQuery } from '@tanstack/react-query';
import { sessionApi } from '../../config/api';

/**
 * Fetches the roster for a given session ID.
 * @param {number | null} sessionId
 */
export function useRoster(sessionId, enabled = true) {
  return useQuery({
    queryKey: ['roster', sessionId],
    queryFn: () => sessionApi.getRoster(sessionId),
    enabled: !!sessionId && enabled,
    staleTime: 1000 * 15,
    refetchInterval: sessionId && enabled ? 1000 * 15 : false,
  });
}
