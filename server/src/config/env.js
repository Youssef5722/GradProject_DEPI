import dotenv from 'dotenv';

dotenv.config({ path: new URL('../../.env', import.meta.url), quiet: true });

export const PORT = Number(process.env.PORT) || 4000;
export const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
export const AI_PROVIDER = process.env.AI_PROVIDER || '';
export const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
export const GROQ_API_KEY = process.env.GROQ_API_KEY || '';

const isDev = (process.env.NODE_ENV || 'development') === 'development';

if (isDev && !GEMINI_API_KEY && !GROQ_API_KEY) {
  console.warn('[env] Warning: GEMINI_API_KEY and GROQ_API_KEY are not set.');
}
