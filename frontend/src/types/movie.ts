export interface HomeMovie {
    id: number;
    title: string;
    releaseDate: string | null;
    releaseYear: string | null;
    posterUrl: string | null;
    backdropUrl: string | null;
    rating: number | null;
    overview: string;
}

export interface HomeMovieCast {
    id: number;
    name: string;
    character: string;
    profileUrl: string | null;
}

export interface HomeMovieDetails extends HomeMovie {
    runtime: number | null;
    genres: string[];
    cast: HomeMovieCast[];
}
