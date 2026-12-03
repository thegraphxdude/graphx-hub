import 'dotenv/config';
import { defineConfig } from 'prisma/config';

// Local Docker Postgres (docker-compose.yml). Lets `prisma generate` run on a fresh clone before .env exists.
const LOCAL_DATABASE_URL = 'postgresql://graphx:graphx@localhost:5433/graphx_hub';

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
