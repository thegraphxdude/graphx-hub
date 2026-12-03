import { z } from 'zod';

/** Response of the API's liveness check. Replaced by the real /health schema in step 1.2. */
export const pingResponseSchema = z.object({
  ok: z.literal(true),
});

export type PingResponse = z.infer<typeof pingResponseSchema>;
