export interface EntryRaw {
    statut: string;
    date_ajout: string;
    genres: string[];
    runtime: number | null;
}

export interface StatsResult {
    total_watched: number;
    avg_rating: number;
    watch_time: { current: number; progression: number };
    library_movies: { current: number; progression: number };
    by_month: Array<{ month: string; count: number }>;
    by_genre: Array<{ genre: string; count: number }>;
    all_entries: EntryRaw[];
}
