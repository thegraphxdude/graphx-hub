import { describe, expect, it } from 'vitest';
import { healthResponseSchema, loginRequestSchema } from './index';

describe('healthResponseSchema', () => {
  it('accepts a healthy response', () => {
    expect(healthResponseSchema.parse({ ok: true, db: true })).toEqual({ ok: true, db: true });
  });

  it('accepts a DB-down response', () => {
    expect(healthResponseSchema.parse({ ok: false, db: false })).toEqual({ ok: false, db: false });
  });

  it('rejects a response without db', () => {
    expect(healthResponseSchema.safeParse({ ok: true }).success).toBe(false);
  });
});

describe('loginRequestSchema', () => {
  it('trims and lower-cases the email', () => {
    expect(loginRequestSchema.parse({ email: '  Pavel@Example.COM ', password: 'x' })).toEqual({
      email: 'pavel@example.com',
      password: 'x',
    });
  });

  it('rejects a bad email or an empty password', () => {
    expect(loginRequestSchema.safeParse({ email: 'nope', password: 'x' }).success).toBe(false);
    expect(loginRequestSchema.safeParse({ email: 'a@b.co', password: '' }).success).toBe(false);
  });
});
