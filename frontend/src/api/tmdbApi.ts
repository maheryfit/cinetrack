import { apiFetch } from './client';
import type { TmdbSearchResponse, TmdbGenre } from '../types/tmdb';
import type { HomeMovie } from '../types/movie';
import type { TmdbSearchMovie } from '../types/tmdb';
import type { WatchStatus } from '../types/library';

export interface DiscoverParams {
    page: number;
    genreIds?: number[];
    year?: string;
    sortBy?: string;
}

export interface MovieLibraryStatus {
    imdb_id: string | null;
    in_library: boolean;
    library_id?: number;
    statut?: WatchStatus;
    rating?: number | null;
    review?: string | null;
}

const POSTER_BASE = 'https://image.tmdb.org/t/p/w500';
const BACKDROP_BASE = 'https://image.tmdb.org/t/p/w1280';

export function mapTmdbMovieToHomeMovie(movie: TmdbSearchMovie): HomeMovie {
    return {
        id: movie.id,
        title: movie.title,
        releaseDate: movie.release_date || null,
        releaseYear: movie.release_date ? movie.release_date.split('-')[0] : null,
        posterUrl: movie.poster_path ? `${POSTER_BASE}${movie.poster_path}` : null,
        backdropUrl: movie.backdrop_path ? `${BACKDROP_BASE}${movie.backdrop_path}` : null,
        rating: movie.vote_average || null,
        overview: movie.overview || '',
    };
}

export const tmdbApi = {
    async search(
        query: string,
        page: number,
        filters?: { year?: string; genreId?: number },
        signal?: AbortSignal,
    ): Promise<TmdbSearchResponse> {
        const params = new URLSearchParams({ q: query, page: String(page) });
        if (filters?.year)    params.set('year', filters.year);
        if (filters?.genreId) params.set('genreIds', String(filters.genreId));
        const res = await apiFetch(`/tmdb/search?${params}`, { signal });
        const body = await res.json();
        return body.data;
    },

    async getLibraryStatus(tmdbId: number, signal?: AbortSignal): Promise<MovieLibraryStatus> {
        const res = await apiFetch(`/tmdb/movie/${tmdbId}/library-status`, { signal });
        const body = await res.json();
        return body.data;
    },

    async getGenres(): Promise<TmdbGenre[]> {
        const res = await apiFetch('/tmdb/genres');
        const body: { success: boolean; data: TmdbGenre[] } = await res.json();
        return body.data;
    },

    async discover(params: DiscoverParams, signal?: AbortSignal): Promise<TmdbSearchResponse> {
        const urlParams = new URLSearchParams({ page: String(params.page) });
        if (params.genreIds?.length) urlParams.set('genreIds', params.genreIds.join(','));
        if (params.year) urlParams.set('year', params.year);
        if (params.sortBy) urlParams.set('sortBy', params.sortBy);
        const res = await apiFetch(`/tmdb/discover?${urlParams}`, { signal });
        const body: { success: boolean; data: TmdbSearchResponse } = await res.json();
        return body.data;
    },
};
