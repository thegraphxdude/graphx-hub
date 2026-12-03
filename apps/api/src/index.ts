import 'dotenv/config';
import { createApp, type Origin } from './app';
import { checkDb, createPrisma } from './db';
import { DEV_LAN_ORIGIN } from './origins';

const port = Number(process.env.PORT ?? 4000);
const isProd = process.env.NODE_ENV === 'production';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('DATABASE_URL is not set (see apps/api/.env.example).');
const prisma = createPrisma(databaseUrl);

const configured = (process.env.WEB_ORIGIN ?? '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

// In dev, also accept the web dev server on any private LAN address so the phone works without config.
const webOrigins: Origin[] = isProd ? configured : [...configured, DEV_LAN_ORIGIN];

const server = createApp({
  webOrigins,
  prisma,
  checkDb: () => checkDb(prisma),
  secureCookies: isProd,
}).listen(port, '0.0.0.0', () => {
  console.log(`API listening on http://localhost:${port}`);
  console.log(`CORS allowed origins: ${webOrigins.map(String).join(', ')}`);
});

function shutdown() {
  server.close();
  void prisma.$disconnect().finally(() => process.exit(0));
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
