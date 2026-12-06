import rateLimit from 'express-rate-limit';

// Will protect the AI routes (10 requests / hour per IP) once AI endpoints are added.
export const aiRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: { message: 'Too many requests, please try again later.' } },
});
