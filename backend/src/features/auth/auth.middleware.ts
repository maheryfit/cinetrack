import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { JwtPayload } from './auth.types';


const SECRET = process.env.JWT_SECRET ?? 'chirpy-dev-secret-change-me';


export interface AuthRequest extends Request {
    user?: {
        id: string;
        username: string;
        email: string;
    };
}

export function verifyJWT(req: AuthRequest, res: Response, next: NextFunction): void {
    const header = req.header("authorization");
    if (!header?.startsWith("Bearer ")) {
        res.status(401).json({ success: false, error: 'Unauthorized: Missing or invalid token format' });
        return;
    }
    // const token = req.headers.authorization?.split(' ')[1];
    const token = header.slice("Bearer ".length);
    if (!token) {
        res.status(401).json({ success: false, error: 'No token' });
        return;
    }

    try {
        const decoded = jwt.verify(token, SECRET) as JwtPayload;
        req.user = { id: decoded.sub, username: decoded.username, email: decoded.email };
        next();
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Invalid token';
        res.status(401).json({ success: false, error: message });
    }
}