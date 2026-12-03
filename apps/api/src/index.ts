import 'dotenv/config';
import { createApp } from './app';
import { loadConfig } from './config';
import { checkDb, createPrisma } from './db';

const config = loadConfig(process.env);
const prisma = createPrisma(config.databaseUrl);

const server = createApp({
  webOrigins: config.webOrigins,
  prisma,
  checkDb: () => checkDb(prisma),
  secureCookies: config.isProd,
  trustProxy: config.trustProxy,
}).listen(config.port, '0.0.0.0', () => {
  console.log(`API listening on http://localhost:${config.port}`);
  console.log(`CORS allowed origins: ${config.webOrigins.map(String).join(', ')}`);
});

function shutdown() {
  server.close();
  void prisma.$disconnect().finally(() => process.exit(0));
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
