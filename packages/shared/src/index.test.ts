import { describe, expect, it } from 'vitest';
import { pingResponseSchema } from './index';

describe('pingResponseSchema', () => {
  it('accepts { ok: true }', () => {
    expect(pingResponseSchema.parse({ ok: true })).toEqual({ ok: true });
  });

  it('rejects anything else', () => {
    expect(pingResponseSchema.safeParse({ ok: false }).success).toBe(false);
  });
});
