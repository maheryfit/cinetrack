import express, { Response } from 'express';
import { tmdbService } from '../tmdb/tmdb.service';

import { TmdbGenre } from '../tmdb/tmdb.types';

const router = express.Router();

let genresCache: TmdbGenre[] | null = null;

router.get('/movies', async (req, res: Response) => {
    try {
        if (!genresCache) {
            genresCache = await tmdbService.getGenres();
        }
        res.json({ success: true, data: genresCache });
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to fetch genres';
        res.status(500).json({ success: false, error: message });
    }
});

export default router;
