import { z } from 'zod';

export const createHistoricMovieSchema = z.object({
    imdbMovieId: z.string().min(1, "imdbMovieId is required"),
    duration: z.number().int().positive("duration must be a positive integer"),
});

export type CreateHistoricMovieDTO = z.infer<typeof createHistoricMovieSchema>;

export const historicMovieQuerySchema = z.object({
    page: z.string().regex(/^\d+$/).transform(Number).optional().default("1"),
    limit: z.string().regex(/^\d+$/).transform(Number).optional().default("20"),
});

export type HistoricMovieQuery = z.infer<typeof historicMovieQuerySchema>;
