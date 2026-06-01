// Réponse TMDB brute — search
export interface TmdbSearchResult {
    id: number;
    title: string;
    overview: string;
    poster_path: string | null;
    backdrop_path: string | null;
    release_date: string;           // 'YYYY-MM-DD'
    vote_average: number;
    vote_count: number;
    genre_ids: number[];
}

// Réponse TMDB brute — détail film
export interface TmdbMovie extends TmdbSearchResult {
    runtime: number | null;
    genres: Array<{ id: number; name: string }>;
    tagline: string;
    status: string;
    popularity: number;
}

// Réponse TMDB brute — casting
export interface TmdbCastMember {
    id: number;
    name: string;
    character: string;
    profile_path: string | null;
    order: number;
}

export interface TmdbCredits {
    cast: TmdbCastMember[];
}

export interface TmdbExternalIds {
    id: number;
    imdb_id: string | null;
}

export interface TmdbGenre {
    id: number;
    name: string;
}

// Ce qu'on renvoie au client — film enrichi avec données perso
export interface EnrichedMovie extends TmdbSearchResult {
    in_library: boolean;
    user_status: string | null;     // statut si in_library
    user_rating: number | null;     // note si in_library
}