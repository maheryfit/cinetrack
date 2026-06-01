import { TmdbCredits, TmdbMovie, TmdbSearchResult, TmdbExternalIds, TmdbGenre } from "./tmdb.types";

const BASE_URL = process.env.TMBD_URI || 'https://api.themoviedb.org/3';

function getTmbdAccessToken(): string {
    const key = process.env.TMDB_ACCESS_TOKEN;
    if (!key) throw new Error('TMDB_ACCESS_TOKEN manquante dans ..env');
    return key;
}
async function tmdbFetch<T>(path: string, params: Record<string, string> = {}): Promise<T> {
    const url = new URL(`${BASE_URL}${path}`);
    url.searchParams.set('language', 'fr-FR');
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

    const options: RequestInit = {
        headers: {
            'Authorization': `Bearer ${getTmbdAccessToken()}`, // Utilisation du Bearer Token ici
            'Accept': 'application/json'
        }
    };

    const res = await fetch(url.toString(), options);

    if (!res.ok) {
        throw new Error(`TMDB error ${res.status} on ${url.toString()}`);
    }

    return res.json() as Promise<T>;
}
export const tmdbService = {

    async getTrending(): Promise<{ results: TmdbSearchResult[]; total_pages: number }> {
        return tmdbFetch('/trending/movie/week');
    },

    async getTopRated(): Promise<{ results: TmdbSearchResult[]; total_pages: number }> {
        return tmdbFetch('/movie/top_rated');
    },

    async search(query: string, page = 1, year?: string): Promise<{ results: TmdbSearchResult[]; total_pages: number }> {
        const params: Record<string, string> = { query, page: String(page) };
        if (year) params.primary_release_year = year;
        return tmdbFetch('/search/movie', params);
    },
    async getMovie(tmdbId: number): Promise<TmdbMovie> {
        return tmdbFetch<TmdbMovie>(`/movie/${tmdbId}`);
    },
    async getCredits(tmdbId: number): Promise<TmdbCredits> {
        const credits = await tmdbFetch<TmdbCredits>(`/movie/${tmdbId}/credits`);
        // On limite au top 10 du casting principal
        return { cast: credits.cast.slice(0, 10) };
    },
    async getMovieExternalIds(tmdbId: number): Promise<TmdbExternalIds> {
        return tmdbFetch<TmdbExternalIds>(`/movie/${tmdbId}/external_ids`);
    },
    async findByImdbId(imdbId: string): Promise<{ movie_results: TmdbSearchResult[] }> {
        return tmdbFetch<{ movie_results: TmdbSearchResult[] }>(`/find/${imdbId}`, { external_source: 'imdb_id' });
    },
    async getGenres(): Promise<TmdbGenre[]> {
        const data = await tmdbFetch<{ genres: TmdbGenre[] }>('/genre/movie/list');
        return data.genres;
    },
    async discover(params: { page: number; genreIds?: string; year?: string; sortBy?: string }): Promise<{ results: TmdbSearchResult[]; total_pages: number }> {
        const tmdbParams: Record<string, string> = {
            page: String(params.page),
            sort_by: params.sortBy || 'popularity.desc',
        };
        if (params.genreIds) tmdbParams.with_genres = params.genreIds;
        if (params.year) tmdbParams.primary_release_year = params.year;
        if (params.sortBy === 'vote_average.desc') tmdbParams['vote_count.gte'] = '200';
        return tmdbFetch('/discover/movie', tmdbParams);
    },
};