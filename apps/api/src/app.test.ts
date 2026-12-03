import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import { createApp } from './app';
import { checkDb, createPrisma } from './db';
import { DEV_LAN_ORIGIN } from './origins';

const prisma = createPrisma(process.env.DATABASE_URL!);
afterAll(() => prisma.$disconnect());

const app = createApp({
  webOrigins: ['http://localhost:5173'],
  prisma,
  checkDb: () => checkDb(prisma),
});

describe('GET /health', () => {
  it('returns { ok: true, db: true } when the database answers', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true, db: true });
  });

  it('returns 503 { ok: false, db: false } when the database is unreachable', async () => {
    const unreachable = createPrisma('postgresql://nobody:nothing@127.0.0.1:1/none');
    const downApp = createApp({
      webOrigins: [],
      prisma: unreachable,
      checkDb: () => checkDb(unreachable),
    });
    const res = await request(downApp).get('/health');
    expect(res.status).toBe(503);
    expect(res.body).toEqual({ ok: false, db: false });
    await unreachable.$disconnect();
  });

  it('allows the web origin with credentials', async () => {
    const res = await request(app).get('/health').set('Origin', 'http://localhost:5173');
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(res.headers['access-control-allow-credentials']).toBe('true');
  });

  it('does not allow other origins', async () => {
    const res = await request(app).get('/health').set('Origin', 'http://evil.example');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });
});

describe('CORS with the production web origin', () => {
  const HUB = 'https://hub.thegraphxdude.com';
  const prodApp = createApp({ webOrigins: [HUB], prisma, checkDb: () => checkDb(prisma) });

  it('answers the login preflight from the hub with credentials allowed', async () => {
    const res = await request(prodApp)
      .options('/auth/login')
      .set('Origin', HUB)
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'content-type');
    expect(res.status).toBe(204);
    expect(res.headers['access-control-allow-origin']).toBe(HUB);
    expect(res.headers['access-control-allow-credentials']).toBe('true');
    expect(res.headers['access-control-allow-methods']).toContain('POST');
  });

  it('does not allow Vercel preview URLs or the dev server', async () => {
    for (const origin of ['https://graphx-hub-git-main.vercel.app', 'http://localhost:5173']) {
      const res = await request(prodApp).get('/health').set('Origin', origin);
      expect(res.headers['access-control-allow-origin']).toBeUndefined();
    }
  });
});

describe('DEV_LAN_ORIGIN', () => {
  it.each([
    'http://localhost:5173',
    'http://192.168.2.11:5173',
    'http://10.0.0.5:5173',
    'http://172.20.1.2:5173',
  ])('allows %s', (origin) => expect(DEV_LAN_ORIGIN.test(origin)).toBe(true));

  it.each([
    'http://evil.example:5173',
    'http://192.168.2.11:3000',
    'https://8.8.8.8:5173',
    'http://172.32.0.1:5173',
  ])('rejects %s', (origin) => expect(DEV_LAN_ORIGIN.test(origin)).toBe(false));

  it('lets the phone call the API in dev', async () => {
    const lanApp = createApp({
      webOrigins: [DEV_LAN_ORIGIN],
      prisma,
      checkDb: async () => true,
    });
    const res = await request(lanApp).get('/health').set('Origin', 'http://192.168.2.11:5173');
    expect(res.headers['access-control-allow-origin']).toBe('http://192.168.2.11:5173');
  });
});
