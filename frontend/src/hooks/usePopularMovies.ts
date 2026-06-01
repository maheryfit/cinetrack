import { useQuery } from '@tanstack/react-query';
import type { HomeMovie } from '../types/movie';
import { homeApi } from '../api/homeApi';

export function usePopularMovies(type: 'popular' | 'top_rated' = 'popular') {
  const { data, isLoading, error } = useQuery<HomeMovie[], Error>({
    queryKey: ['movies', 'popular', type],
    queryFn: ({ signal }) => homeApi.getPopularMovies(type, signal),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  return {
    movies: data || [],
    isLoading,
    error
  };
}
