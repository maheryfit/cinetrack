export interface MonthStat {
    month: string;
    count: number;
}

export interface GenreStat {
    genre: string;
    count: number;
}

export interface ProgressionCard {
    current: number;
    progression: number; // Percentage difference
}

export interface EntryRaw {
    statut: string;         // 'vu' | 'a_voir' | 'en_cours' | 'abandonne'
    date_ajout: string;     // ISO timestamp
    genres: string[];
    runtime: number | null; // minutes
}

export interface StatsResult {
    total_watched: number;
    avg_rating: number;
    watch_time: ProgressionCard;
    library_movies: ProgressionCard;
    by_month: MonthStat[];
    by_genre: GenreStat[];
    all_entries: EntryRaw[]; // raw — client computes charts from this
}