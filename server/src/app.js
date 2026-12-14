import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { CORS_ORIGINS } from './config/env.js';
import healthRouter from './routes/health.js';
import aiRouter from './routes/ai.routes.js';
import cvRouter from './routes/cv.routes.js';
import { errorHandler } from './middleware/errorHandler.js';
import { AppError } from './utils/AppError.js';

const app = express();

// Trust the first proxy hop (e.g. Render) so rate limiting and logs see real client IPs.
app.set('trust proxy', 1);

app.use(helmet());
app.use(
  cors({
    origin: CORS_ORIGINS,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-Stub-Fail'],
    exposedHeaders: ['RateLimit-Limit', 'RateLimit-Remaining', 'RateLimit-Reset'],
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));

app.use('/api/health', healthRouter);
app.use('/api/ai', aiRouter);
app.use('/api/cv', cvRouter);

app.use((req, res, next) => {
  next(new AppError(404, 'NOT_FOUND', `Not found: ${req.method} ${req.originalUrl}`));
});

app.use(errorHandler);

export default app;
