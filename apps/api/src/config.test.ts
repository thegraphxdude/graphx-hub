import { describe, expect, it } from 'vitest';
import { loadConfig } from './config';
import { DEV_LAN_ORIGIN } from './origins';

const DB = 'postgresql://u:p@localhost:5432/db';

describe('loadConfig', () => {
  it('requires DATABASE_URL', () => {
    expect(() => loadConfig({})).toThrow(/DATABASE_URL/);
  });

  it('in dev: allows the LAN dev origin, no proxy trust, port 4000 by default', () => {
    const config = loadConfig({ DATABASE_URL: DB });
    expect(config).toEqual({
      port: 4000,
      isProd: false,
      databaseUrl: DB,
      webOrigins: [DEV_LAN_ORIGIN],
      trustProxy: false,
    });
  });

  it('in production: refuses to start without WEB_ORIGIN', () => {
    expect(() => loadConfig({ NODE_ENV: 'production', DATABASE_URL: DB })).toThrow(/WEB_ORIGIN/);
    expect(() =>
      loadConfig({ NODE_ENV: 'production', DATABASE_URL: DB, WEB_ORIGIN: ' , ' }),
    ).toThrow(/WEB_ORIGIN/);
  });

  it('in production: only the configured origins, trusts the proxy, uses PORT', () => {
    const config = loadConfig({
      NODE_ENV: 'production',
      DATABASE_URL: DB,
      WEB_ORIGIN: 'https://hub.thegraphxdude.com, https://other.example',
      PORT: '8080',
    });
    expect(config.webOrigins).toEqual(['https://hub.thegraphxdude.com', 'https://other.example']);
    expect(config.trustProxy).toBe(true);
    expect(config.port).toBe(8080);
  });

  it('rejects an invalid PORT', () => {
    expect(() => loadConfig({ DATABASE_URL: DB, PORT: 'abc' })).toThrow(/PORT/);
  });
});
