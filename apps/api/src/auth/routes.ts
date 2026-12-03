import argon2 from 'argon2';
import { Router } from 'express';
import { loginRequestSchema, type ErrorResponse, type MeResponse } from '@graphx/shared';
import type { PrismaClient } from '../db';
import { createRateLimiter, type RateLimitOptions } from './rate-limit';
import { createRequireAuth, currentUser } from './require-auth';
import { SESSION_COOKIE, cookieOptions, createSession, deleteSession, readCookie } from './session';

export interface AuthRouterOptions {
  prisma: PrismaClient;
  secureCookies: boolean;
  loginRateLimit?: RateLimitOptions;
}

const INVALID_LOGIN: ErrorResponse = { error: 'Email or password is incorrect' };

// Verified against when the email is unknown, so both failure cases take about the same time.
let dummyHash: Promise<string> | undefined;
function getDummyHash() {
  dummyHash ??= argon2.hash('not-a-real-password', { type: argon2.argon2id });
  return dummyHash;
}

export function createAuthRouter({
  prisma,
  secureCookies,
  loginRateLimit = { limit: 5, windowMs: 60_000 },
}: AuthRouterOptions) {
  const router = Router();
  const requireAuth = createRequireAuth(prisma, secureCookies);

  router.post('/login', createRateLimiter(loginRateLimit), async (req, res) => {
    const parsed = loginRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      const body: ErrorResponse = { error: 'Enter your email and password' };
      res.status(400).json(body);
      return;
    }
    const { email, password } = parsed.data;

    const user = await prisma.user.findUnique({ where: { email } });
    const valid = user
      ? await argon2.verify(user.passwordHash, password)
      : (await argon2.verify(await getDummyHash(), password), false);
    if (!user || !valid) {
      res.status(401).json(INVALID_LOGIN);
      return;
    }

    const { token, expiresAt } = await createSession(prisma, user.id);
    res.cookie(SESSION_COOKIE, token, cookieOptions(secureCookies, expiresAt));
    const body: MeResponse = { user: { id: user.id, email: user.email, name: user.name } };
    res.json(body);
  });

  router.post('/logout', async (req, res) => {
    const token = readCookie(req, SESSION_COOKIE);
    if (token) await deleteSession(prisma, token);
    // Express 5's clearCookie sets its own past expiry; the other options must match the original cookie.
    res.clearCookie(SESSION_COOKIE, cookieOptions(secureCookies, new Date(0)));
    res.status(204).end();
  });

  router.get('/me', requireAuth, (req, res) => {
    const body: MeResponse = { user: currentUser(req) };
    res.json(body);
  });

  return { router, requireAuth };
}
