import cors from 'cors';
import express from 'express';
import type { PingResponse } from '@graphx/shared';

export type Origin = string | RegExp;

export interface AppOptions {
  /** Origins allowed to call the API with credentials (cookies). */
  webOrigins: Origin[];
}

export function createApp({ webOrigins }: AppOptions) {
  const app = express();

  app.disable('x-powered-by');
  app.use(cors({ origin: webOrigins, credentials: true }));
  app.use(express.json());

  // Temporary liveness route; step 1.2 replaces it with GET /health (which also checks the DB).
  app.get('/ping', (_req, res) => {
    const body: PingResponse = { ok: true };
    res.json(body);
  });

  return app;
}
