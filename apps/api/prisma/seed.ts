import 'dotenv/config';
import argon2 from 'argon2';
import { createPrisma } from '../src/db';

function fail(message: string): never {
  console.error(`Seed failed: ${message}`);
  process.exit(1);
}

const email = process.env.SEED_EMAIL?.trim().toLowerCase();
const password = process.env.SEED_PASSWORD;
const name = process.env.SEED_NAME?.trim() || 'Pavel';
const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) fail('DATABASE_URL is not set (see apps/api/.env.example).');
if (!email) fail('SEED_EMAIL is not set in apps/api/.env.');
if (!password || password.length < 8) {
  fail('SEED_PASSWORD must be set in apps/api/.env and be at least 8 characters.');
}

const prisma = createPrisma(databaseUrl);

try {
  const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
  // Upsert so re-running the seed resets the password instead of failing or duplicating.
  const user = await prisma.user.upsert({
    where: { email },
    update: { passwordHash, name },
    create: { email, passwordHash, name },
  });
  const host = new URL(databaseUrl).host; // host only: never print the password
  console.log(`Seeded user ${user.email} (${user.id}) in the database at ${host}`);
} finally {
  await prisma.$disconnect();
}
