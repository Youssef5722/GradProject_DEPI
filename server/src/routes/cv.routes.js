import { Router } from 'express';
import { handleExtractCv } from '../controllers/cv.controller.js';
import { aiRateLimiter } from '../middleware/rateLimit.js';
import { uploadSingleCv, validateUploadedPdf } from '../middleware/uploadPdf.js';

const router = Router();

router.post('/extract', aiRateLimiter, uploadSingleCv, validateUploadedPdf, handleExtractCv);

export default router;
