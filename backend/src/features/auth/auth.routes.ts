import express, { Response } from 'express';
import { authService } from './auth.service';
import { authRepository } from './auth.repository';
import { verifyJWT, AuthRequest } from './auth.middleware';
import { LoginSchema, RegisterSchema } from './auth.schema';
import { validate } from '../../shared/middleware/validator';
import { z } from 'zod';

const router = express.Router();

router.post('/register', validate(z.object({ body: RegisterSchema })), async (req, res, next) => {
    try {
        const user = await authService.register(req.body);
        res.json({ success: true, data: user });
    } catch (err) {
        next(err);
    }
});

router.post('/login', validate(z.object({ body: LoginSchema })), async (req, res, next) => {
    try {
        const result = await authService.login(req.body);
        res.json({ success: true, data: result });
    } catch (err) {
        next(err);
    }
});

router.get('/me', verifyJWT, (req: AuthRequest, res: Response) => {
    const user = authRepository.findById(req.user!.id);
    if (!user) { res.status(404).json({ success: false, error: 'User not found' }); return; }
    res.json({ success: true, data: authRepository.toPublic(user) });
});

router.patch('/profile', verifyJWT, async (req: AuthRequest, res: Response) => {
    try {
        const bio = typeof req.body.bio === 'string' ? req.body.bio.slice(0, 160) : '';
        const user = await authService.updateProfile(req.user!.id, bio);
        res.json({ success: true, data: user });
    } catch (err) {
        res.status(400).json({ success: false, error: err instanceof Error ? err.message : 'Failed' });
    }
});

router.patch('/account', verifyJWT, async (req: AuthRequest, res: Response) => {
    try {
        const { username, email, gender, birth_date } = req.body;
        const user = await authService.updateAccount(req.user!.id, { username, email, gender, birth_date });
        res.json({ success: true, data: user });
    } catch (err) {
        res.status(400).json({ success: false, error: err instanceof Error ? err.message : 'Failed' });
    }
});

router.patch('/password', verifyJWT, async (req: AuthRequest, res: Response) => {
    try {
        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || !newPassword) {
            res.status(400).json({ success: false, error: 'Champs manquants' }); return;
        }
        if ((newPassword as string).length < 8) {
            res.status(400).json({ success: false, error: 'Le nouveau mot de passe doit contenir au moins 8 caractères' }); return;
        }
        await authService.changePassword(req.user!.id, currentPassword, newPassword);
        res.json({ success: true });
    } catch (err) {
        res.status(400).json({ success: false, error: err instanceof Error ? err.message : 'Failed' });
    }
});

router.patch('/avatar', verifyJWT, (req: AuthRequest, res: Response) => {
    try {
        const { avatar } = req.body;
        if (typeof avatar !== 'string' || !avatar.startsWith('data:image/')) {
            res.status(400).json({ success: false, error: 'Format invalide (data URL attendu)' }); return;
        }
        if (avatar.length > 2_097_152) {
            res.status(400).json({ success: false, error: 'Image trop grande (max ~1.5 Mo)' }); return;
        }
        authRepository.updateAvatar(req.user!.id, avatar);
        const user = authRepository.findById(req.user!.id)!;
        res.json({ success: true, data: authRepository.toPublic(user) });
    } catch (err) {
        res.status(400).json({ success: false, error: err instanceof Error ? err.message : 'Failed' });
    }
});

router.patch('/privacy', verifyJWT, (req: AuthRequest, res: Response) => {
    try {
        const { is_private } = req.body;
        if (typeof is_private !== 'boolean' && is_private !== 0 && is_private !== 1) {
            res.status(400).json({ success: false, error: 'is_private must be boolean' }); return;
        }
        authRepository.updatePrivacy(req.user!.id, Boolean(is_private));
        const user = authRepository.findById(req.user!.id)!;
        res.json({ success: true, data: authRepository.toPublic(user) });
    } catch (err) {
        res.status(400).json({ success: false, error: err instanceof Error ? err.message : 'Failed' });
    }
});

export default router;