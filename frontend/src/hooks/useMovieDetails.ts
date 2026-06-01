import { useQuery } from '@tanstack/react-query';
import type { HomeMovieDetails } from '../types/movie';
import { homeApi } from '../api/homeApi';

export function useMovieDetails(id: number | null) {
    const { data, isLoading, error } = useQuery<HomeMovieDetails, Error>({
        queryKey: ['movies', 'details', id],
        queryFn: ({ signal }) => homeApi.getMovieDetails(id!, signal),
        enabled: id !== null,
        staleTime: 1000 * 60 * 15, // 15 minutes cache for details
    });

    return {
        movie: data || null,
        isLoading,
        error
    };
}
