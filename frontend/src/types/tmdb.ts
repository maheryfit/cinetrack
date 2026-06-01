export interface TmdbSearchMovie {
    id: number;
    title: string;
    overview: string;
    poster_path: string | null;
    backdrop_path: string | null;
    release_date: string;
    vote_average: number;
    vote_count: number;
    genre_ids: number[];
    in_library: boolean;
    user_status: string | null;
    user_rating: number | null;
}

export interface TmdbSearchResponse {
    results: TmdbSearchMovie[];
    total_pages: number;
}

export interface TmdbGenre {
    id: number;
    name: string;
}
