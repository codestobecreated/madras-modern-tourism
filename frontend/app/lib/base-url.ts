// Django backend address — every backend call in the frontend goes through apiUrl() below.
//
// The URL is NOT written in code. It comes only from the env files (frontend/):
//   .env.development   -> npm run dev            (local backend)
//   .env.production    -> npm run build / start  (live backend)
// Next.js reads them automatically; restart `npm run dev` after changing one.

const envUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
if (!envUrl) {
  throw new Error("NEXT_PUBLIC_BACKEND_URL is not set - add it to frontend/.env.development / .env.production");
}

/** The backend this build talks to (from the env file), without a trailing slash. */
export const BACKEND_URL = envUrl.replace(/\/+$/, "");

/** Base of the backend API: `${BACKEND_URL}/api`. */
export const API_URL = `${BACKEND_URL}/api`;

/**
 * Full URL of a backend API route, e.g. apiUrl("tours/") -> <NEXT_PUBLIC_BACKEND_URL>/api/tours/.
 * Adds the trailing slash Django needs (before any ?query).
 */
export function apiUrl(path: string) {
  const [route, query] = path.replace(/^\/+/, "").split("?");
  const withSlash = route.endsWith("/") ? route : `${route}/`;
  return `${API_URL}/${withSlash}${query ? `?${query}` : ""}`;
}
