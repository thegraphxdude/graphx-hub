import { describe, expect, it } from 'vitest';
import { healthResponseSchema } from './index';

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
