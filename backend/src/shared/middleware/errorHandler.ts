import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

interface AppError extends Error {
    status?: number;
}

function isAppError(err: unknown): err is AppError {
    return err instanceof Error;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
    if (err instanceof ZodError) {
        return res.status(400).json({
            success: false,
            error: 'Validation error',
            details: err.errors.map(e => ({
                path: e.path.join('.'),
                message: e.message,
            })),
        });
    }
    console.error('[error]', err);

    let status = 500;
    let message = 'Internal server error';

    if (isAppError(err)) {
        status = err.status || 500;
        message = err.message;
    }

    res.status(status).json({ success: false, error: message });
}