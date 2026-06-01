import { apiFetch } from './client';
import type { HomeMovie, HomeMovieDetails } from '../types/movie';

export const homeApi = {
    async getPopularMovies(type: 'popular' | 'top_rated' = 'popular', signal?: AbortSignal): Promise<HomeMovie[]> {
        const response = await apiFetch(`/home/popular-movies?type=${type}`, { signal });
        const data = await response.json();
        return data.data;
    },

    async searchMovies(query: string, signal?: AbortSignal): Promise<HomeMovie[]> {
        if (!query.trim()) {
            return [];
        }
        const response = await apiFetch(`/home/search-movies?q=${encodeURIComponent(query)}`, { signal });
        const data = await response.json();
        return data.data;
    },

    async getMovieDetails(id: number, signal?: AbortSignal): Promise<HomeMovieDetails> {
        const response = await apiFetch(`/home/movies/${id}`, { signal });
        const data = await response.json();
        return data.data;
    }
};
