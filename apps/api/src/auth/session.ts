import { createHash, randomBytes } from 'node:crypto';
import type { CookieOptions, Request } from 'express';
import type { AuthUser } from '@graphx/shared';
import type { PrismaClient } from '../db';

export const SESSION_COOKIE = 'gx_session';
const DAY_MS = 24 * 60 * 60 * 1000;
/** A session lasts 30 days from its last renewal. */
export const SESSION_TTL_MS = 30 * DAY_MS;
/** Renew (slide) the expiry once less than half the lifetime is left, so active use never logs out. */
const RENEW_WHEN_LEFT_MS = SESSION_TTL_MS / 2;

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function cookieOptions(secure: boolean, expires: Date): CookieOptions {
  return { httpOnly: true, secure, sameSite: 'lax', path: '/', expires };
}

/** Reads one cookie from the request's Cookie header (no cookie-parser needed). */
export function readCookie(req: Request, name: string): string | undefined {
  const header = req.headers.cookie;
  if (!header) return undefined;
  for (const part of header.split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    if (part.slice(0, eq).trim() !== name) continue;
    const value = part.slice(eq + 1).trim();
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  }
  return undefined;
}

export async function createSession(prisma: PrismaClient, userId: string) {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await prisma.session.create({ data: { userId, tokenHash: hashToken(token), expiresAt } });
  return { token, expiresAt };
}

export interface ActiveSession {
  id: string;
  user: AuthUser;
  expiresAt: Date;
  /** True when the expiry was just pushed forward and the cookie should be re-sent. */
  renewed: boolean;
}

/** Looks up a session by its cookie token. Deletes it and returns null when it has expired. */
export async function findSession(
  prisma: PrismaClient,
  token: string,
): Promise<ActiveSession | null> {
  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: { select: { id: true, email: true, name: true } } },
  });
  if (!session) return null;

  const now = Date.now();
  if (session.expiresAt.getTime() <= now) {
    await prisma.session.deleteMany({ where: { id: session.id } });
    return null;
  }

  if (session.expiresAt.getTime() - now < RENEW_WHEN_LEFT_MS) {
    const expiresAt = new Date(now + SESSION_TTL_MS);
    await prisma.session.update({ where: { id: session.id }, data: { expiresAt } });
    return { id: session.id, user: session.user, expiresAt, renewed: true };
  }

  return { id: session.id, user: session.user, expiresAt: session.expiresAt, renewed: false };
}

export async function deleteSession(prisma: PrismaClient, token: string) {
  await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
}
