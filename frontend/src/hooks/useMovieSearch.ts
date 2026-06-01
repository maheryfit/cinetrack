import { useQuery } from '@tanstack/react-query';
import type { HomeMovie } from '../types/movie';
import { homeApi } from '../api/homeApi';

export function useMovieSearch(query: string) {
    const trimmedQuery = query.trim();

    const { data, isLoading, error } = useQuery<HomeMovie[], Error>({
        queryKey: ['movies', 'search', trimmedQuery],
        queryFn: ({ signal }) => homeApi.searchMovies(trimmedQuery, signal),
        enabled: trimmedQuery.length > 0,
        staleTime: 1000 * 60, // 1 minute
    });

    return { 
        results: data || [], 
        isLoading: trimmedQuery.length > 0 ? isLoading : false, 
        error 
    };
}
