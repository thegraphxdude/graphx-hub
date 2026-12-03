/**
 * Stops a production build that has no API URL. Without it the app would call port 4000 on its own
 * host, which doesn't exist in production, and fail only at runtime.
 */
export function checkBuildEnv(mode: string, env: Record<string, string | undefined>): void {
  if (mode !== 'production') return;
  const url = env.VITE_API_URL?.trim();
  if (!url) {
    throw new Error(
      'VITE_API_URL is not set for the production build (see apps/web/.env.production).',
    );
  }
  if (!/^https?:\/\/[^/]+$/.test(url)) {
    throw new Error(
      `VITE_API_URL must be an origin without a path or trailing slash, e.g. https://api.thegraphxdude.com (got "${url}").`,
    );
  }
}
