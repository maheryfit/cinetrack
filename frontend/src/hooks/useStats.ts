import { useQuery } from '@tanstack/react-query';
import { statsApi } from '../api/statsApi';
import type { StatsResult } from '../types/stats';

export function useStats() {
    return useQuery<StatsResult, Error>({
        queryKey: ['stats'],
        queryFn: ({ signal }) => statsApi.getStats(signal),
        staleTime: 1000 * 60 * 2,
    });
}
