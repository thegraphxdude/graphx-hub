import 'dotenv/config';
import { defineConfig } from 'prisma/config';

// Local Docker Postgres (docker-compose.yml). Lets `prisma generate` run on a fresh clone before .env exists.
const LOCAL_DATABASE_URL = 'postgresql://graphx:graphx@localhost:5433/graphx_hub';

// In production a missing DATABASE_URL must fail loudly, not quietly try the local Docker address.
// (The Docker build runs `prisma generate` before NODE_ENV is set, so the fallback still works there.)
if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) {
  throw new Error(
    'DATABASE_URL is not set. On Railway: api › Variables › DATABASE_URL = ${{Postgres.DATABASE_URL}}',
  );
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: process.env.DATABASE_URL ?? LOCAL_DATABASE_URL,
  },
});
