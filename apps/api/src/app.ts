import cors from 'cors';
import express from 'express';
import type { HealthResponse } from '@graphx/shared';

export type Origin = string | RegExp;

export interface AppOptions {
  /** Origins allowed to call the API with credentials (cookies). */
  webOrigins: Origin[];
  /** Resolves true when the database answers a query. Must not throw. */
  checkDb: () => Promise<boolean>;
}

export function createApp({ webOrigins, checkDb }: AppOptions) {
  const app = express();

  app.disable('x-powered-by');
  app.use(cors({ origin: webOrigins, credentials: true }));
  app.use(express.json());

  app.get('/health', async (_req, res) => {
    const db = await checkDb();
    const body: HealthResponse = { ok: db, db };
    res.status(db ? 200 : 503).json(body);
  });

  return app;
}
