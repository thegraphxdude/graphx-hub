import argon2 from 'argon2';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app';
import { createPrisma } from '../db';
import { SESSION_COOKIE, SESSION_TTL_MS, hashToken } from './session';

const prisma = createPrisma(process.env.DATABASE_URL!);

const EMAIL = 'auth-test@example.com';
const PASSWORD = 'correct horse battery';
let userId: string;

beforeAll(async () => {
  await prisma.user.deleteMany({ where: { email: EMAIL } });
  const user = await prisma.user.create({
    data: {
      email: EMAIL,
      name: 'Test User',
      passwordHash: await argon2.hash(PASSWORD, { type: argon2.argon2id }),
    },
  });
  userId = user.id;
});

afterAll(async () => {
  await prisma.user.deleteMany({ where: { email: EMAIL } }); // sessions cascade
  await prisma.$disconnect();
});

/** A fresh app per test, so the login rate limit never leaks between tests. */
function makeApp(secureCookies = false) {
  return createApp({ webOrigins: [], prisma, checkDb: async () => true, secureCookies });
}

function sessionCookie(res: request.Response): string {
  const cookies = ([] as string[]).concat(res.headers['set-cookie'] ?? []);
  const cookie = cookies.find((c) => c.startsWith(`${SESSION_COOKIE}=`));
  if (!cookie) throw new Error('no session cookie set');
  return cookie;
}

/** Just `name=value`, as a browser would send it back. */
function cookieHeader(setCookie: string) {
  return setCookie.split(';')[0]!;
}

async function login(app = makeApp()) {
  const res = await request(app).post('/auth/login').send({ email: EMAIL, password: PASSWORD });
  expect(res.status).toBe(200);
  return { res, cookie: cookieHeader(sessionCookie(res)) };
}

describe('POST /auth/login', () => {
  it('returns the user and sets an httpOnly, SameSite=Lax session cookie', async () => {
    const { res } = await login();
    expect(res.body).toEqual({ user: { id: userId, email: EMAIL, name: 'Test User' } });

    const setCookie = sessionCookie(res);
    expect(setCookie).toMatch(/HttpOnly/i);
    expect(setCookie).toMatch(/SameSite=Lax/i);
    expect(setCookie).not.toMatch(/Secure/i);
    expect(setCookie).toMatch(/Expires=/i);
  });

  it('stores only a hash of the token', async () => {
    const { cookie } = await login();
    const token = cookie.slice(`${SESSION_COOKIE}=`.length);
    expect(await prisma.session.count({ where: { tokenHash: token } })).toBe(0);
    expect(await prisma.session.count({ where: { tokenHash: hashToken(token) } })).toBe(1);
  });

  it('accepts the email in any case and with spaces', async () => {
    const res = await request(makeApp())
      .post('/auth/login')
      .send({ email: '  Auth-Test@Example.com ', password: PASSWORD });
    expect(res.status).toBe(200);
  });

  it('sets Secure on the cookie in production mode', async () => {
    const { res } = await login(makeApp(true));
    expect(sessionCookie(res)).toMatch(/Secure/i);
  });

  it('rejects a wrong password with 401 and no cookie', async () => {
    const res = await request(makeApp())
      .post('/auth/login')
      .send({ email: EMAIL, password: 'wrong password' });
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Email or password is incorrect' });
    expect(res.headers['set-cookie']).toBeUndefined();
  });

  it('rejects an unknown email with the same 401 message', async () => {
    const res = await request(makeApp())
      .post('/auth/login')
      .send({ email: 'nobody@example.com', password: PASSWORD });
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Email or password is incorrect' });
  });

  it('rejects an invalid body with 400', async () => {
    const res = await request(makeApp()).post('/auth/login').send({ email: 'not-an-email' });
    expect(res.status).toBe(400);
  });

  it('rejects malformed JSON with 400', async () => {
    const res = await request(makeApp())
      .post('/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email":');
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Bad request' });
  });

  it('allows 5 attempts per minute per IP, then returns 429', async () => {
    const app = makeApp();
    for (let i = 0; i < 5; i++) {
      const res = await request(app).post('/auth/login').send({ email: EMAIL, password: 'nope' });
      expect(res.status).toBe(401);
    }
    const blocked = await request(app)
      .post('/auth/login')
      .send({ email: EMAIL, password: PASSWORD });
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers['retry-after'])).toBeGreaterThan(0);
  });

  it('behind a proxy (trustProxy), limits each client IP separately', async () => {
    const app = createApp({ webOrigins: [], prisma, checkDb: async () => true, trustProxy: true });
    const attempt = (ip: string) =>
      request(app)
        .post('/auth/login')
        .set('X-Forwarded-For', ip)
        .send({ email: EMAIL, password: 'nope' });

    for (let i = 0; i < 5; i++) expect((await attempt('203.0.113.1')).status).toBe(401);
    expect((await attempt('203.0.113.1')).status).toBe(429);
    // Another client behind the same proxy is not locked out.
    expect((await attempt('203.0.113.2')).status).toBe(401);
  });
});

describe('GET /auth/me', () => {
  it('returns 401 without a cookie', async () => {
    const res = await request(makeApp()).get('/auth/me');
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Not logged in' });
  });

  it('returns 401 with an unknown token', async () => {
    const res = await request(makeApp()).get('/auth/me').set('Cookie', `${SESSION_COOKIE}=bogus`);
    expect(res.status).toBe(401);
  });

  it('returns the user with a valid session cookie', async () => {
    const { cookie } = await login();
    const res = await request(makeApp()).get('/auth/me').set('Cookie', `other=1; ${cookie}`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ user: { id: userId, email: EMAIL, name: 'Test User' } });
    expect(res.headers['set-cookie']).toBeUndefined(); // fresh session: no renewal needed
  });

  it('returns 401 and deletes the session once it has expired', async () => {
    const { cookie } = await login();
    const tokenHash = hashToken(cookie.slice(`${SESSION_COOKIE}=`.length));
    await prisma.session.update({
      where: { tokenHash },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });

    const res = await request(makeApp()).get('/auth/me').set('Cookie', cookie);
    expect(res.status).toBe(401);
    expect(await prisma.session.count({ where: { tokenHash } })).toBe(0);
  });

  it('renews a session that is past half its lifetime', async () => {
    const { cookie } = await login();
    const tokenHash = hashToken(cookie.slice(`${SESSION_COOKIE}=`.length));
    const soon = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    await prisma.session.update({ where: { tokenHash }, data: { expiresAt: soon } });

    const res = await request(makeApp()).get('/auth/me').set('Cookie', cookie);
    expect(res.status).toBe(200);
    expect(sessionCookie(res)).toMatch(/Expires=/i);
    const session = await prisma.session.findUniqueOrThrow({ where: { tokenHash } });
    expect(session.expiresAt.getTime()).toBeGreaterThan(Date.now() + SESSION_TTL_MS - 60_000);
  });
});

describe('POST /auth/logout', () => {
  it('deletes the session and clears the cookie', async () => {
    const app = makeApp();
    const { cookie } = await login(app);

    const res = await request(app).post('/auth/logout').set('Cookie', cookie);
    expect(res.status).toBe(204);
    expect(sessionCookie(res)).toMatch(new RegExp(`^${SESSION_COOKIE}=;`));

    const me = await request(app).get('/auth/me').set('Cookie', cookie);
    expect(me.status).toBe(401);
  });

  it('succeeds without a cookie', async () => {
    const res = await request(makeApp()).post('/auth/logout');
    expect(res.status).toBe(204);
  });
});
