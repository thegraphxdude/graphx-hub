import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { AuthUser, ErrorResponse } from '@graphx/shared';
import type { PrismaClient } from '../db';
import { SESSION_COOKIE, cookieOptions, findSession, readCookie } from './session';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      /** Set by `requireAuth`. */
      user?: AuthUser;
    }
  }
}

/** The logged-in user. Only call in handlers behind `requireAuth`. */
export function currentUser(req: Request): AuthUser {
  if (!req.user) throw new Error('currentUser() used on a route without requireAuth');
  return req.user;
}

/** Rejects the request with 401 unless it carries a valid session cookie; sets `req.user`. */
export function createRequireAuth(prisma: PrismaClient, secureCookies: boolean): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction) => {
    const token = readCookie(req, SESSION_COOKIE);
    const session = token ? await findSession(prisma, token) : null;
    if (!token || !session) {
      const body: ErrorResponse = { error: 'Not logged in' };
      res.status(401).json(body);
      return;
    }
    if (session.renewed) {
      res.cookie(SESSION_COOKIE, token, cookieOptions(secureCookies, session.expiresAt));
    }
    req.user = session.user;
    next();
  };
}
