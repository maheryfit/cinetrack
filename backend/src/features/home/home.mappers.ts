import { TmdbSearchResult, TmdbMovie, TmdbCredits } from '../tmdb/tmdb.types';
import { HomeMovie, HomeMovieDetails } from './home.types';

export function mapToHomeMovie(tmdbMovie: TmdbSearchResult): HomeMovie {
    const posterUrl = tmdbMovie.poster_path ? `https://image.tmdb.org/t/p/w500${tmdbMovie.poster_path}` : null;
    const backdropUrl = tmdbMovie.backdrop_path ? `https://image.tmdb.org/t/p/w1280${tmdbMovie.backdrop_path}` : null;
    const releaseYear = tmdbMovie.release_date ? tmdbMovie.release_date.split('-')[0] : null;

    return {
        id: tmdbMovie.id,
        title: tmdbMovie.title,
        releaseDate: tmdbMovie.release_date || null,
        releaseYear: releaseYear,
        posterUrl: posterUrl,
        backdropUrl: backdropUrl,
        rating: tmdbMovie.vote_average || null,
        overview: tmdbMovie.overview || ''
    };
}

export function mapToHomeMovieDetails(movie: TmdbMovie, credits: TmdbCredits): HomeMovieDetails {
    const baseMovie = mapToHomeMovie(movie);
    
    return {
        ...baseMovie,
        runtime: movie.runtime,
        genres: movie.genres?.map(g => g.name) || [],
        cast: credits.cast?.map(member => ({
            id: member.id,
            name: member.name,
            character: member.character,
            profileUrl: member.profile_path ? `https://image.tmdb.org/t/p/w185${member.profile_path}` : null
        })) || []
    };
}
