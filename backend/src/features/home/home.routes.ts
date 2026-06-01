import express, { Response, Request } from 'express';
import { tmdbService } from '../tmdb/tmdb.service';
import { mapToHomeMovie, mapToHomeMovieDetails } from './home.mappers';
import { TmdbSearchResult } from '../tmdb/tmdb.types';

const router = express.Router();

router.get('/popular-movies', async (req: Request, res: Response) => {
    try {
        const type = req.query.type as string;
        let response: { results: TmdbSearchResult[] };
        let limit = 4;

        if (type === 'top_rated') {
            response = await tmdbService.getTopRated();
            limit = 6;
        } else {
            response = await tmdbService.getTrending();
            limit = 4;
        }

        const results = response.results || [];
        const movies = results.slice(0, limit).map(mapToHomeMovie);
        res.json({ success: true, data: movies });
    } catch (error) {
        console.error('Error fetching movies:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch movies' });
    }
});

router.get('/search-movies', async (req: Request, res: Response) => {
    try {
        const query = (req.query.q as string || '').trim();
        if (!query) {
            return res.json({ success: true, data: [] });
        }

        const { results } = await tmdbService.search(query, 1);
        const movies = results.slice(0, 4).map(mapToHomeMovie);
        res.json({ success: true, data: movies });
    } catch (error) {
        console.error('Error searching movies:', error);
        res.status(500).json({ success: false, error: 'Failed to search movies' });
    }
});

router.get('/movies/:id', async (req: Request, res: Response) => {
    try {
        const movieId = parseInt(req.params.id, 10);
        if (isNaN(movieId)) {
            return res.status(400).json({ success: false, error: 'Invalid movie ID' });
        }

        const [movie, credits] = await Promise.all([
            tmdbService.getMovie(movieId),
            tmdbService.getCredits(movieId)
        ]);

        const detailedMovie = mapToHomeMovieDetails(movie, credits);
        res.json({ success: true, data: detailedMovie });
    } catch (error) {
        console.error(`Error fetching movie details for ID ${req.params.id}:`, error);
        res.status(500).json({ success: false, error: 'Failed to fetch movie details' });
    }
});

export default router;
