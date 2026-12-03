import { describe, expect, it } from 'vitest';
import { checkBuildEnv } from './vite.env-check';

describe('checkBuildEnv', () => {
  it('rejects a production build without VITE_API_URL', () => {
    expect(() => checkBuildEnv('production', {})).toThrow(/VITE_API_URL is not set/);
    expect(() => checkBuildEnv('production', { VITE_API_URL: '  ' })).toThrow(/not set/);
  });

  it('rejects a URL with a path or trailing slash', () => {
    expect(() =>
      checkBuildEnv('production', { VITE_API_URL: 'https://api.thegraphxdude.com/' }),
    ).toThrow(/without a path/);
    expect(() => checkBuildEnv('production', { VITE_API_URL: 'api.thegraphxdude.com' })).toThrow();
  });

  it('accepts a production build with an API origin', () => {
    expect(() =>
      checkBuildEnv('production', { VITE_API_URL: 'https://api.thegraphxdude.com' }),
    ).not.toThrow();
  });

  it('does not require it in dev or test', () => {
    expect(() => checkBuildEnv('development', {})).not.toThrow();
    expect(() => checkBuildEnv('test', {})).not.toThrow();
  });
});
