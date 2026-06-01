import express, { Response } from 'express';
import { verifyJWT, AuthRequest } from '../auth/auth.middleware';
import { statsService } from './stats.service';

const router = express.Router();

router.get('/', verifyJWT, async (req: AuthRequest, res: Response) => {
    try {
        const stats = await statsService.getStats(req.user!.id);
        res.json({ success: true, data: stats });
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to fetch stats';
        res.status(500).json({ success: false, error: message });
    }
});

export default router;