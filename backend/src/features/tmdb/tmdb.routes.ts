import express, { Response } from 'express';
import { tmdbService } from './tmdb.service';
import { AuthRequest, verifyJWT } from '../auth/auth.middleware';
import { libraryRepository } from '../library/library.repository';


const router = express.Router();

router.get('/search', verifyJWT, async (req: AuthRequest, res: Response) => {
    const query = req.query.q as string;
    const page = parseInt(req.query.page as string) || 1;
    const year = req.query.year as string | undefined;
    const genreIds = req.query.genreIds as string | undefined; // comma-separated IDs

    if (!query?.trim()) return res.status(400).json({ success: false, error: 'Query parameter "q" is required' });

    const { results, total_pages } = await tmdbService.search(query, page, year);
    const libraryMap = await libraryRepository.getStatusMap(req.user!.id);

    let enriched = results.map(film => ({
        ...film,
        in_library: film.id in libraryMap,
        user_status: libraryMap[film.id]?.status ?? null,
        user_rating: libraryMap[film.id]?.rating ?? null,
    }));

    if (genreIds) {
        const ids = genreIds.split(',').map(Number).filter(Boolean);
        if (ids.length > 0) {
            enriched = enriched.filter(film => ids.some(id => film.genre_ids.includes(id)));
        }
    }

    res.json({ success: true, data: { results: enriched, total_pages } });
});

router.get('/movie/:tmdbId', verifyJWT, async (req: AuthRequest, res: Response) => {
    const tmdbId = parseInt(req.params.tmdbId);
    if (isNaN(tmdbId)) {
        res.status(400).json({ success: false, error: 'Invalid TMDB ID' }); return;
    }
    const movie = await tmdbService.getMovie(tmdbId);
    res.json({ success: true, data: movie });
});

// GET /api/tmdb/movie/:tmdbId/library-status — imdb_id + user library entry
router.get('/movie/:tmdbId/library-status', verifyJWT, async (req: AuthRequest, res: Response) => {
    const tmdbId = parseInt(req.params.tmdbId);
    if (isNaN(tmdbId)) {
        res.status(400).json({ success: false, error: 'Invalid TMDB ID' }); return;
    }

    const externalIds = await tmdbService.getMovieExternalIds(tmdbId);
    const imdbId = externalIds.imdb_id;

    if (!imdbId) {
        res.json({ success: true, data: { imdb_id: null, in_library: false } }); return;
    }

    const entry = libraryRepository.findByUserAndImdbId(req.user!.id, imdbId);
    if (!entry) {
        res.json({ success: true, data: { imdb_id: imdbId, in_library: false } }); return;
    }

    res.json({
        success: true,
        data: {
            imdb_id: imdbId,
            in_library: true,
            library_id: entry.id,
            statut: entry.statut,
            rating: entry.rating,
            review: entry.review,
        },
    });
});

// GET /api/tmdb/genres — list of movie genres (public, cached 1h)
router.get('/genres', async (_req, res: Response) => {
    try {
        const genres = await tmdbService.getGenres();
        res.json({ success: true, data: genres });
    } catch (err) {
        res.status(500).json({ success: false, error: err instanceof Error ? err.message : 'Error' });
    }
});

// GET /api/tmdb/discover — paginated discover with genre/year/sort filters
router.get('/discover', verifyJWT, async (req: AuthRequest, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const genreIds = req.query.genreIds as string | undefined;
        const year = req.query.year as string | undefined;
        const sortBy = (req.query.sortBy as string) || 'popularity.desc';

        const { results, total_pages } = await tmdbService.discover({ page, genreIds, year, sortBy });
        const libraryMap = await libraryRepository.getStatusMap(req.user!.id);
        const enriched = results.map(film => ({
            ...film,
            in_library: film.id in libraryMap,
            user_status: libraryMap[film.id]?.status ?? null,
            user_rating: libraryMap[film.id]?.rating ?? null,
        }));
        res.json({ success: true, data: { results: enriched, total_pages } });
    } catch (err) {
        res.status(500).json({ success: false, error: err instanceof Error ? err.message : 'Error' });
    }
});

// GET /api/tmdb/movie/:tmdbId/credits — casting top 10 (public)
router.get('/movie/:tmdbId/credits', async (req, res: Response) => {
    const tmdbId = Number(req.params.tmdbId);

    if (isNaN(tmdbId)) {
        res.status(400).json({ success: false, error: 'tmdbId invalide' });
        return;
    }

    const credits = await tmdbService.getCredits(tmdbId);
    res.json({ success: true, data: credits });
});


export default router;