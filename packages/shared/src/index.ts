import { z } from 'zod';

/** Response of `GET /health`: the API is up and Postgres answered a query. */
export const healthResponseSchema = z.object({
  ok: z.boolean(),
  db: z.boolean(),
});

export type HealthResponse = z.infer<typeof healthResponseSchema>;

/** Body of `POST /auth/login`. The email is trimmed and lower-cased. */
export const loginRequestSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1).max(200),
});

export type LoginRequest = z.infer<typeof loginRequestSchema>;

/** The logged-in user, as returned by `POST /auth/login` and `GET /auth/me`. */
export const authUserSchema = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string(),
});

export type AuthUser = z.infer<typeof authUserSchema>;

export const meResponseSchema = z.object({ user: authUserSchema });

export type MeResponse = z.infer<typeof meResponseSchema>;

/** Error body for 4xx responses. */
export const errorResponseSchema = z.object({ error: z.string() });

export type ErrorResponse = z.infer<typeof errorResponseSchema>;
