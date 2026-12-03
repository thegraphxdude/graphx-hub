import 'dotenv/config';

const DEFAULT_TEST_DATABASE_URL = 'postgresql://graphx:graphx@localhost:5433/graphx_hub_test';

/** Database used by `pnpm test`. Must be a separate `*_test` database so tests never touch real data. */
export function testDatabaseUrl(): string {
  const url = process.env.TEST_DATABASE_URL || DEFAULT_TEST_DATABASE_URL;
  const name = new URL(url).pathname.slice(1);
  if (!name.endsWith('_test')) {
    throw new Error(`TEST_DATABASE_URL must point at a *_test database, got "${name}".`);
  }
  return url;
}
