import multer from 'multer';
import { AppError } from '../utils/AppError.js';

export function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({
      error: {
        code: err.code,
        message: err.message,
      },
    });
  }

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        error: {
          code: 'FILE_TOO_LARGE',
          message: 'PDF file exceeds the 5 MB size limit. Please upload a smaller file.',
        },
      });
    }

    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Please attach a single PDF file in the "cv" field.',
      },
    });
  }

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid JSON in request body.',
      },
    });
  }

  if (err?.type === 'entity.too.large' || err?.status === 413) {
    return res.status(413).json({
      error: {
        code: 'FILE_TOO_LARGE',
        message: 'Request payload exceeds the 2 MB size limit.',
      },
    });
  }

  const status = Number.isInteger(err?.status) ? err.status : 500;
  const code = status === 404 ? 'NOT_FOUND' : 'INTERNAL_ERROR';
  const message =
    status === 404
      ? err.message || 'Resource not found.'
      : 'An unexpected internal error occurred. Please try again.';

  if (status >= 500) {
    console.error('[errorHandler]', err?.message || err);
  }

  return res.status(status).json({
    error: {
      code,
      message,
    },
  });
}
