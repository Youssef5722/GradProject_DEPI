import { Router } from 'express';
import {
  handleGenerateAbout,
  handleOptimizeProjectDescription,
} from '../controllers/ai.controller.js';
import { aiRateLimiter } from '../middleware/rateLimit.js';
import {
  validateAboutRequest,
  validateProjectDescriptionRequest,
} from '../middleware/validateAiRequests.js';

const router = Router();

router.post('/about', aiRateLimiter, validateAboutRequest, handleGenerateAbout);
router.post(
  '/project-description',
  aiRateLimiter,
  validateProjectDescriptionRequest,
  handleOptimizeProjectDescription
);

export default router;
