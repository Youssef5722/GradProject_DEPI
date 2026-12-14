import dotenv from 'dotenv';

dotenv.config({ path: new URL('../../.env', import.meta.url), quiet: true });

export const PORT = Number(process.env.PORT) || 4000;
export const STUB_MODE = process.env.STUB_MODE !== 'false';
export const CORS_ORIGIN =
  process.env.CORS_ORIGIN || process.env.CLIENT_ORIGIN || 'http://localhost:5173';
export const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
export const AI_TIMEOUT_MS = 15_000;
export const MAX_PDF_BYTES = 5 * 1024 * 1024;

const isDev = (process.env.NODE_ENV || 'development') === 'development';

if (isDev && STUB_MODE) {
  console.log('[env] Running with STUB_MODE=true (AI and CV endpoints return stub responses).');
} else if (isDev && !STUB_MODE && !GEMINI_API_KEY) {
  console.warn('[env] Warning: STUB_MODE=false and GEMINI_API_KEY is not set.');
}
