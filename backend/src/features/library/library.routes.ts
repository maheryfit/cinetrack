import express, { Response } from 'express';
import { verifyJWT, AuthRequest } from '../auth/auth.middleware';
import { libraryService } from './library.service';
import { addEntrySchema, updateEntrySchema, updateStatusSchema, libraryQuerySchema } from './library.schema';

const router = express.Router();
router.use(verifyJWT);

router.post('/', async (req: AuthRequest, res: Response) => {
    try {
        const dto = addEntrySchema.parse(req.body);
        const entry = await libraryService.addEntry(req.user!.id, dto);
        res.status(201).json({ success: true, data: entry });
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to add entry';
        res.status(400).json({ success: false, error: message });
    }
});

router.put('/:libraryId', async (req: AuthRequest, res: Response) => {
    try {
        const dto = updateEntrySchema.parse(req.body);
        const entry = await libraryService.updateEntry(req.user!.id, parseInt(req.params.libraryId), dto);
        res.status(200).json({ success: true, data: entry });
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to update entry';
        res.status(400).json({ success: false, error: message });
    }
});

router.patch('/:libraryId/status', async (req: AuthRequest, res: Response) => {
    try {
        const dto = updateStatusSchema.parse(req.body);
        const entry = await libraryService.updateStatus(req.user!.id, parseInt(req.params.libraryId), dto);
        res.status(200).json({ success: true, data: entry });
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to update status';
        res.status(400).json({ success: false, error: message });
    }
});

router.delete('/:libraryId', async (req: AuthRequest, res: Response) => {
    try {
        const success = await libraryService.deleteEntry(req.user!.id, parseInt(req.params.libraryId));
        if (!success) {
             res.status(404).json({ success: false, error: 'Entry not found' });
             return;
        }
        res.status(204).send();
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to delete entry';
        res.status(400).json({ success: false, error: message });
    }
});

router.get('/', async (req: AuthRequest, res: Response) => {
    try {
        const query = libraryQuerySchema.parse(req.query);
        const entries = await libraryService.getLibrary(req.user!.id, query);
        res.status(200).json({ success: true, data: entries });
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to fetch library';
        res.status(500).json({ success: false, error: message });
    }
});

router.post('/import', async (req: AuthRequest, res: Response) => {
    try {
        const rawEntries = req.body.entries;
        if (!Array.isArray(rawEntries)) {
            res.status(400).json({ success: false, error: 'entries must be an array' });
            return;
        }
        const entries = rawEntries.slice(0, 500);

        let imported = 0;
        let skipped = 0;
        let failed = 0;
        const errors: string[] = [];

        for (const raw of entries) {
            try {
                const dto = addEntrySchema.parse({
                    imdbMovieId: raw.imdbMovieId,
                    statut: raw.statut ?? 'a_voir',
                    rating: raw.rating ?? null,
                    review: raw.review ?? undefined,
                });
                await libraryService.addEntry(req.user!.id, dto);
                imported++;
            } catch (err) {
                const msg = err instanceof Error ? err.message : 'Unknown error';
                if (msg.includes('déjà')) {
                    skipped++;
                } else {
                    failed++;
                    if (errors.length < 10) errors.push(`${raw.imdbMovieId ?? '?'}: ${msg}`);
                }
            }
        }

        res.json({ success: true, data: { imported, skipped, failed, errors } });
    } catch (err) {
        res.status(400).json({ success: false, error: err instanceof Error ? err.message : 'Import failed' });
    }
});

export default router;