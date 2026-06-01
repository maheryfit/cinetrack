import express, { Response } from 'express';
import { verifyJWT, AuthRequest } from '../auth/auth.middleware';
import { listsService } from './lists.service';

const router = express.Router();

router.get('/', verifyJWT, async (req: AuthRequest, res: Response) => {
    try {
        const lists = await listsService.getLists(req.user!.id);
        res.json({ success: true, data: lists });
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to fetch lists';
        res.status(500).json({ success: false, error: message });
    }
});

router.post('/', verifyJWT, async (req: AuthRequest, res: Response) => {
    try {
        const list = await listsService.createList(req.user!.id, req.body);
        res.json({ success: true, data: list });
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to create list';
        res.status(400).json({ success: false, error: message });
    }
});

router.put('/:listId/reorder', verifyJWT, async (req: AuthRequest, res: Response) => {
    try {
        const list = await listsService.reorderItems(req.user!.id, req.params.listId, req.body.items);
        res.json({ success: true, data: list });
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to reorder items';
        res.status(400).json({ success: false, error: message });
    }
});

router.delete('/:listId', verifyJWT, async (req: AuthRequest, res: Response) => {
    try {
        await listsService.deleteList(req.user!.id, req.params.listId);
        res.json({ success: true });
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to delete list';
        res.status(400).json({ success: false, error: message });
    }
});

export default router;