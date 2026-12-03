import { defineConfig } from 'vitest/config';
import { testDatabaseUrl } from './src/test/db-url';

export default defineConfig({
  test: {
    globalSetup: ['./src/test/global-setup.ts'],
    // Every test (and the app under test) sees the test database as DATABASE_URL.
    env: { DATABASE_URL: testDatabaseUrl() },
  },
});
