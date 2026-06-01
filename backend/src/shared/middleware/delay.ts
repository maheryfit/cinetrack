import type { NextFunction, Request, Response } from "express";

const delayMs = Number(process.env.DELAY_MS ?? 0);

export function artificialDelay(_req: Request, _res: Response, next: NextFunction): void {
  if (delayMs <= 0) {
    next();
    return;
  }
  setTimeout(next, delayMs);
}
