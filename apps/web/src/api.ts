import { errorResponseSchema } from '@graphx/shared';

/** Base URL of the API. Defaults to port 4000 on the host that served the page. */
export const API_URL: string =
  import.meta.env.VITE_API_URL || `${window.location.protocol}//${window.location.hostname}:4000`;

/** A non-2xx answer from the API. `status` is 0 when the server could not be reached. */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

interface ApiOptions<T> {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  /** Validates the JSON response. Omit for responses without a body. */
  schema?: { parse: (data: unknown) => T };
}

/** Calls the API with the session cookie and returns the parsed JSON body. */
export async function api<T = void>(path: string, options: ApiOptions<T> = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: options.method ?? 'GET',
      credentials: 'include',
      headers: options.body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new ApiError(0, "Can't reach the server. Check your connection.");
  }

  if (!res.ok) {
    const parsed = errorResponseSchema.safeParse(await res.json().catch(() => null));
    throw new ApiError(
      res.status,
      parsed.success ? parsed.data.error : `Request failed (${res.status})`,
    );
  }

  if (!options.schema) return undefined as T;
  return options.schema.parse(await res.json());
}
