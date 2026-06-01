import express, { Response } from 'express';
import { verifyJWT, AuthRequest } from '../auth/auth.middleware';
import { historicMovieService } from './historicMovie.service';
import { createHistoricMovieSchema, historicMovieQuerySchema } from './historicMovie.schema';

const router = express.Router();

router.use(verifyJWT);

router.post('/', (req: AuthRequest, res: Response) => {
    try {
        const dto = createHistoricMovieSchema.parse(req.body);
        const entry = historicMovieService.createEntry(req.user!.id, dto);
        res.status(201).json({ success: true, data: historicMovieService.mapToResponse(entry) });
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to add history entry';
        res.status(400).json({ success: false, error: message });
    }
});

router.get('/', (req: AuthRequest, res: Response) => {
    try {
        const query = historicMovieQuerySchema.parse(req.query);
        const result = historicMovieService.getHistory(req.user!.id, query.page, query.limit);
        res.status(200).json({ success: true, data: result });
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to fetch history';
        res.status(400).json({ success: false, error: message });
    }
});

export default router;
