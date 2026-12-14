import rateLimit from 'express-rate-limit';
import { STUB_MODE } from '../config/env.js';

// Protects AI/CV routes (60 requests / hour per IP) when running against real Gemini.
export const aiRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 60,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => STUB_MODE,
  message: {
    error: {
      code: 'AI_RATE_LIMITED',
      message: 'Too many AI requests. Please wait a bit before trying again.',
    },
  },
});
