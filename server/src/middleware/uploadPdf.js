import multer from 'multer';
import { MAX_PDF_BYTES } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

function isPdfFile(file) {
  const hasPdfMime = file.mimetype === 'application/pdf';
  const hasPdfExt =
    typeof file.originalname === 'string' && file.originalname.toLowerCase().endsWith('.pdf');
  return hasPdfMime && hasPdfExt;
}

function hasPdfMagicBytes(buffer) {
  return (
    Buffer.isBuffer(buffer) &&
    buffer.length >= 5 &&
    buffer.subarray(0, 5).toString('ascii') === '%PDF-'
  );
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_PDF_BYTES,
    files: 1,
  },
  fileFilter(req, file, cb) {
    if (!isPdfFile(file)) {
      return cb(
        new AppError(
          415,
          'UNSUPPORTED_FILE_TYPE',
          'Only PDF files (.pdf) are supported for CV import.'
        )
      );
    }
    return cb(null, true);
  },
});

export const uploadSingleCv = upload.single('cv');

export function validateUploadedPdf(req, res, next) {
  if (!req.file || !req.file.buffer || req.file.size === 0) {
    return next(
      new AppError(400, 'VALIDATION_ERROR', 'Please attach a non-empty PDF file in the "cv" field.')
    );
  }

  if (!isPdfFile(req.file) || !hasPdfMagicBytes(req.file.buffer)) {
    return next(
      new AppError(
        415,
        'UNSUPPORTED_FILE_TYPE',
        'Only valid PDF files (.pdf) are supported for CV import.'
      )
    );
  }

  return next();
}
