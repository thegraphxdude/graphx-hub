import type { Origin } from './app';
import { DEV_LAN_ORIGIN } from './origins';

export interface Config {
  port: number;
  isProd: boolean;
  databaseUrl: string;
  /** Origins allowed to call the API with credentials (cookies). */
  webOrigins: Origin[];
  /** Behind a reverse proxy (Railway) in production: take the client IP from X-Forwarded-For. */
  trustProxy: boolean;
}

/** Reads the API settings from environment variables; throws with a clear message when one is missing. */
export function loadConfig(env: NodeJS.ProcessEnv): Config {
  const isProd = env.NODE_ENV === 'production';

  const databaseUrl = env.DATABASE_URL;
  if (!databaseUrl) throw new Error('DATABASE_URL is not set (see apps/api/.env.example).');

  const configured = (env.WEB_ORIGIN ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  if (isProd && configured.length === 0) {
    throw new Error(
      'WEB_ORIGIN is not set. In production it must list the web app origin, e.g. https://hub.thegraphxdude.com',
    );
  }

  const port = Number(env.PORT ?? 4000);
  if (!Number.isInteger(port) || port <= 0)
    throw new Error(`PORT is not a valid port: ${env.PORT}`);

  return {
    port,
    isProd,
    databaseUrl,
    // In dev, also accept the web dev server on any private LAN address so the phone works without config.
    webOrigins: isProd ? configured : [...configured, DEV_LAN_ORIGIN],
    trustProxy: isProd,
  };
}
