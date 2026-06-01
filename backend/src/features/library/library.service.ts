/* eslint-disable @typescript-eslint/no-explicit-any */
import { tmdbService } from '../tmdb/tmdb.service';
import { libraryRepository } from './library.repository';
import { AddEntryDTO, LibraryQuery, UpdateEntryDTO, UpdateStatusDTO } from './library.schema';

export const libraryService = {
  async getLibrary(userId: string, filters: LibraryQuery) {
    const { items, total } = libraryRepository.findByUserWithFilters(userId, filters);
    return {
      items,
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages: Math.ceil(total / filters.limit),
    };
  },

  async addEntry(userId: string, dto: AddEntryDTO) {
    // Résoudre le film TMDB via IMDb ID pour récupérer le snapshot
    let tmdbMovie;
    try {
      const findRes = await tmdbService.findByImdbId(dto.imdbMovieId);
      if (findRes.movie_results.length > 0) {
        // Fetch full movie details for snapshot
        tmdbMovie = await tmdbService.getMovie(findRes.movie_results[0].id);
      }
    } catch (e) {
      throw new Error('Failed to resolve movie via TMDB', { cause: e });
    }

    if (!tmdbMovie) {
      throw new Error('Movie not found in TMDB');
    }

    const existing = libraryRepository.findByUserAndImdbId(userId, dto.imdbMovieId);
    if (existing) throw new Error('Film déjà dans la bibliothèque');

    const tmdb_snapshot = {
      title: tmdbMovie.title,
      poster_path: tmdbMovie.poster_path,
      release_year: tmdbMovie.release_date ? parseInt(tmdbMovie.release_date.slice(0, 4)) : null,
      genres: tmdbMovie.genres.map((g) => g.name),
      runtime: tmdbMovie.runtime,
      tmdb_rating: tmdbMovie.vote_average,
      popularity: tmdbMovie.popularity,
    };

    libraryRepository.insertCache(dto.imdbMovieId, tmdbMovie.id, tmdb_snapshot);

    const createdEntry = libraryRepository.insert(
      userId,
      dto.imdbMovieId,
      dto.rating || null,
      dto.statut,
      dto.review || null
    );
    return this.enrich(createdEntry, tmdb_snapshot);
  },

  updateEntry(userId: string, id: number, dto: UpdateEntryDTO) {
    return libraryRepository.update(
      userId,
      id,
      dto.rating !== undefined ? dto.rating : null,
      dto.statut,
      dto.review !== undefined ? dto.review : null
    ); // Minimal return for update or enrich if needed.
  },

  updateStatus(userId: string, id: number, dto: UpdateStatusDTO) {
    return libraryRepository.updateStatus(userId, id, dto.statut);
  },

  deleteEntry(userId: string, id: number) {
    return libraryRepository.delete(userId, id);
  },

  enrich(row: any, snapshot: any) {
    return {
      id: row.id,
      imdbMovieId: row.imdb_movie_id,
      title: snapshot.title,
      poster: snapshot.poster_path
        ? `https://image.tmdb.org/t/p/w500${snapshot.poster_path}`
        : null,
      status: row.statut,
      genres: snapshot.genres || [],
      year: snapshot.release_year,
      runtime: snapshot.runtime,
      tmdbAverageRating: snapshot.tmdb_rating,
      userRating: row.rating,
      review: row.review,
      dateAjout: row.date_ajout,
    };
  },
};
