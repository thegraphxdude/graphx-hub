import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app';
import { DEV_LAN_ORIGIN } from './origins';

const app = createApp({ webOrigins: ['http://localhost:5173'] });

describe('GET /ping', () => {
  it('returns { ok: true }', async () => {
    const res = await request(app).get('/ping');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });

  it('allows the web origin with credentials', async () => {
    const res = await request(app).get('/ping').set('Origin', 'http://localhost:5173');
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(res.headers['access-control-allow-credentials']).toBe('true');
  });

  it('does not allow other origins', async () => {
    const res = await request(app).get('/ping').set('Origin', 'http://evil.example');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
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
    const lanApp = createApp({ webOrigins: [DEV_LAN_ORIGIN] });
    const res = await request(lanApp).get('/ping').set('Origin', 'http://192.168.2.11:5173');
    expect(res.headers['access-control-allow-origin']).toBe('http://192.168.2.11:5173');
  });
});
