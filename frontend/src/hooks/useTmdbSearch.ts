import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { tmdbApi } from '../api/tmdbApi';
import type { TmdbSearchResponse } from '../types/tmdb';

interface SearchFilters {
    year?: string;
    genreId?: number;
}

export function useTmdbSearch(query: string, page: number, filters?: SearchFilters) {
    const trimmedQuery = query.trim();

    const { data, isLoading, error, refetch } = useQuery<TmdbSearchResponse, Error>({
        queryKey: ['tmdb', 'search', trimmedQuery, page, filters],
        queryFn: ({ signal }) => tmdbApi.search(trimmedQuery, page, filters, signal),
        enabled: trimmedQuery.length > 0,
        staleTime: 1000 * 60,
        placeholderData: keepPreviousData,
    });

    return {
        results: data?.results ?? [],
        totalPages: data?.total_pages ?? 0,
        isLoading: trimmedQuery.length > 0 ? isLoading : false,
        error,
        refetch,
    };
}
