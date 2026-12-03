import cors from 'cors';
import express, { type ErrorRequestHandler } from 'express';
import type { ErrorResponse, HealthResponse } from '@graphx/shared';
import type { RateLimitOptions } from './auth/rate-limit';
import { createAuthRouter } from './auth/routes';
import type { PrismaClient } from './db';

export type Origin = string | RegExp;

export interface AppOptions {
  /** Origins allowed to call the API with credentials (cookies). */
  webOrigins: Origin[];
  prisma: PrismaClient;
  /** Resolves true when the database answers a query. Must not throw. */
  checkDb: () => Promise<boolean>;
  /** Send the session cookie with `Secure` (production, HTTPS). */
  secureCookies?: boolean;
  /** Override the login rate limit (default 5 per minute per IP). */
  loginRateLimit?: RateLimitOptions;
  /**
   * Trust one proxy hop (Railway's edge) so `req.ip` is the client from X-Forwarded-For.
   * Without it every request looks like the proxy and shares one login rate limit.
   */
  trustProxy?: boolean;
}

export function createApp({
  webOrigins,
  prisma,
  checkDb,
  secureCookies = false,
  loginRateLimit,
  trustProxy = false,
}: AppOptions) {
  const app = express();

  app.disable('x-powered-by');
  if (trustProxy) app.set('trust proxy', 1);
  app.use(cors({ origin: webOrigins, credentials: true }));
  app.use(express.json());

  app.get('/health', async (_req, res) => {
    const db = await checkDb();
    const body: HealthResponse = { ok: db, db };
    res.status(db ? 200 : 503).json(body);
  });

  // Every route added after /auth must use `requireAuth` and filter by req.user.id.
  const auth = createAuthRouter({ prisma, secureCookies, loginRateLimit });
  app.use('/auth', auth.router);

  // Express recognises error handlers by their 4 parameters, so `_next` must stay.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const onError: ErrorRequestHandler = (err: unknown, _req, res, _next) => {
    const status =
      typeof err === 'object' && err !== null && 'status' in err && typeof err.status === 'number'
        ? err.status
        : 500;
    if (status >= 500) console.error(err);
    const body: ErrorResponse = { error: status >= 500 ? 'Server error' : 'Bad request' };
    res.status(status).json(body);
  };
  app.use(onError);

  return app;
}
