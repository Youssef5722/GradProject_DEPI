const rawApiUrl = typeof import.meta !== 'undefined' ? import.meta.env?.VITE_API_URL : '';

/**
 * Base origin for backend API calls (`import.meta.env.VITE_API_URL` without trailing slash).
 * Defaults to "" (same-origin) so local Vite dev proxies `/api/*` to the backend.
 */
export const API_BASE = typeof rawApiUrl === 'string' ? rawApiUrl.trim().replace(/\/+$/, '') : '';
