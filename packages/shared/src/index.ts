import { z } from 'zod';

/** Response of `GET /health`: the API is up and Postgres answered a query. */
export const healthResponseSchema = z.object({
  ok: z.boolean(),
  db: z.boolean(),
});

export type HealthResponse = z.infer<typeof healthResponseSchema>;
