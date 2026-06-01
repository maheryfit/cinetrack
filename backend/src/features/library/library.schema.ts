import { z } from 'zod';

export const tmdbSnapshotSchema = z.object({
  title: z.string(),
  poster_path: z.string().nullable(),
  release_year: z.number().nullable(),
  genres: z.array(z.string()),
  runtime: z.number().nullable(),
  tmdb_rating: z.number().nullable(),
  popularity: z.number().nullable(),
});

export const addEntrySchema = z.object({
  imdbMovieId: z.string().min(1),
  statut:      z.enum(['a_voir', 'en_cours', 'vu', 'abandonne']),
  rating:      z.number().min(0).max(10).nullable().optional(),
  review:      z.string().optional(),
});

export const updateEntrySchema = z.object({
  rating:      z.number().min(0).max(10).nullable().optional(),
  review:      z.string().optional(),
  statut:      z.enum(['a_voir', 'en_cours', 'vu', 'abandonne']).optional(),
});

export const updateStatusSchema = z.object({
  statut:      z.enum(['a_voir', 'en_cours', 'vu', 'abandonne']),
});

export const libraryQuerySchema = z.object({
  page:         z.string().regex(/^\d+$/).transform(Number).optional().default("1"),
  limit:        z.string().regex(/^\d+$/).transform(Number).optional().default("20"),
  statut:       z.enum(['a_voir', 'en_cours', 'vu', 'abandonne']).optional(),
  genre:        z.string().optional(),
  year:         z.string().regex(/^\d+$/).transform(Number).optional(),
  search:       z.string().optional(),
  minRating:    z.string().regex(/^\d+(\.\d+)?$/).transform(Number).optional(),
  sortBy:       z.string().optional().default('dateAjout'),
  sortOrder:    z.enum(['asc', 'desc']).optional().default('desc'),
  tmdbCategory: z.enum(['top_rated', 'popular']).optional(),
});

export type AddEntryDTO = z.infer<typeof addEntrySchema>;
export type UpdateEntryDTO = z.infer<typeof updateEntrySchema>;
export type UpdateStatusDTO = z.infer<typeof updateStatusSchema>;
export type LibraryQuery = z.infer<typeof libraryQuerySchema>;
export type TmdbSnapshotDTO = z.infer<typeof tmdbSnapshotSchema>;
