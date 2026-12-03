/** Base URL of the API. Defaults to port 4000 on the host that served the page. */
export const API_URL: string =
  import.meta.env.VITE_API_URL || `${window.location.protocol}//${window.location.hostname}:4000`;
