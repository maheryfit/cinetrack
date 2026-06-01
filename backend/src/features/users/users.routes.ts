import express, { Request, Response } from 'express';
import { authRepository } from '../auth/auth.repository';
import { libraryRepository } from '../library/library.repository';

const router = express.Router();

// GET /api/users/:username — public profile (no email, no auth required)
router.get('/:username', (req: Request, res: Response) => {
    const user = authRepository.findByUsername(req.params.username);
    if (!user) {
        res.status(404).json({ success: false, error: 'Utilisateur introuvable' }); return;
    }
    res.json({
        success: true,
        data: {
            id: user.id,
            username: user.username,
            avatar_url: user.avatar_url,
            bio: user.bio,
            is_private: user.is_private,
            created_at: user.created_at,
        },
    });
});

// GET /api/users/:username/watched — watched films (empty if profile is private)
router.get('/:username/watched', (req: Request, res: Response) => {
    const user = authRepository.findByUsername(req.params.username);
    if (!user) {
        res.status(404).json({ success: false, error: 'Utilisateur introuvable' }); return;
    }

    if (user.is_private) {
        res.json({ success: true, data: [] }); return;
    }

    const { items } = libraryRepository.findByUserWithFilters(user.id, {
        statut: 'vu',
        page: 1,
        limit: 200,
        sortBy: 'dateAjout',
        sortOrder: 'desc',
    });

    const watched = items.map((e: Record<string, unknown>) => ({
        title: e.title,
        poster: e.poster,
        year: e.year,
        userRating: e.userRating,
        tmdbAverageRating: e.tmdbAverageRating,
    }));

    res.json({ success: true, data: watched });
});

export default router;
