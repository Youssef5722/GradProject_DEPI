import dotenv from 'dotenv';

dotenv.config({ path: new URL('../../.env', import.meta.url), quiet: true });

export const PORT = Number(process.env.PORT) || 4000;
export const STUB_MODE = process.env.STUB_MODE !== 'false';

const rawCorsOrigin =
  process.env.CORS_ORIGIN || process.env.CLIENT_ORIGIN || 'http://localhost:5173';
export const CORS_ORIGINS = rawCorsOrigin
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

export const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || '').trim();
export const GEMINI_MODEL = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();
export const AI_TIMEOUT_MS = 15_000;
export const CV_TIMEOUT_MS = 30_000;
export const MAX_PDF_BYTES = 5 * 1024 * 1024;

const isPlaceholderKey = GEMINI_API_KEY === 'your-gemini-api-key-here';

if (!STUB_MODE && (!GEMINI_API_KEY || isPlaceholderKey)) {
  throw new Error('[env] Fatal: GEMINI_API_KEY must be set to a valid key when STUB_MODE=false.');
}

const isDev = (process.env.NODE_ENV || 'development') === 'development';

if (isDev && STUB_MODE) {
  console.log('[env] Running with STUB_MODE=true (AI and CV endpoints return stub responses).');
} else if (!STUB_MODE) {
  console.log(`[env] Running in live Gemini mode (model: ${GEMINI_MODEL}).`);
}
