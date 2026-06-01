import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { tmdbApi } from '../api/tmdbApi';
import type { DiscoverParams } from '../api/tmdbApi';
import type { TmdbSearchResponse } from '../types/tmdb';

export function useTmdbDiscover(params: DiscoverParams, enabled: boolean) {
    const { data, isLoading, error, refetch } = useQuery<TmdbSearchResponse, Error>({
        queryKey: ['tmdb', 'discover', params],
        queryFn: ({ signal }) => tmdbApi.discover(params, signal),
        enabled,
        staleTime: 1000 * 60,
        placeholderData: keepPreviousData,
    });

    return {
        results: data?.results ?? [],
        totalPages: data?.total_pages ?? 0,
        isLoading: enabled ? isLoading : false,
        error,
        refetch,
    };
}
