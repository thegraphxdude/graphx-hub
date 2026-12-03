import type { Request, RequestHandler, Response, NextFunction } from 'express';
import type { ErrorResponse } from '@graphx/shared';

export interface RateLimitOptions {
  /** Requests allowed per window per IP. */
  limit: number;
  windowMs: number;
}

/**
 * Fixed-window, per-IP rate limiter kept in memory (resets when the API restarts).
 * Fine for a single API process; behind a proxy in production, `createApp({ trustProxy })` makes `req.ip` the client.
 */
export function createRateLimiter({ limit, windowMs }: RateLimitOptions): RequestHandler {
  const hits = new Map<string, { count: number; resetAt: number }>();

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    if (hits.size > 1000) {
      for (const [key, entry] of hits) if (entry.resetAt <= now) hits.delete(key);
    }

    const key = req.ip ?? 'unknown';
    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;

    if (entry.count > limit) {
      res.setHeader('Retry-After', String(Math.ceil((entry.resetAt - now) / 1000)));
      const body: ErrorResponse = { error: 'Too many attempts. Try again in a minute.' };
      res.status(429).json(body);
      return;
    }
    next();
  };
}
