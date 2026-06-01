import { useQuery } from '@tanstack/react-query';
import { tmdbApi } from '../api/tmdbApi';
import type { TmdbGenre } from '../types/tmdb';

export function useTmdbGenres() {
    return useQuery<TmdbGenre[], Error>({
        queryKey: ['tmdb', 'genres'],
        queryFn: () => tmdbApi.getGenres(),
        staleTime: 1000 * 60 * 60,
    });
}
