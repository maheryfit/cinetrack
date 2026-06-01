export type WatchStatus = 'a_voir' | 'en_cours' | 'vu' | 'abandonne';

export interface LibraryEntry {
    id: number;
    imdbMovieId: string;
    tmdbId: number;
    title: string;
    poster: string | null;
    statut: WatchStatus;
    genres: string[];
    year: number | null;
    tmdbAverageRating: number | null;
    userRating: number | null;
    review: string | null;
    dateAjout: string;
}

export interface LibraryFilters {
    statut?: WatchStatus;
    genre?: string;
    year?: number;
    search?: string;
    minRating?: number;
    sortBy?: 'dateAjout' | 'title' | 'rating';
    sortOrder?: 'asc' | 'desc';
    tmdbCategory?: 'top_rated' | 'popular';
    page?: number;
    limit?: number;
}
