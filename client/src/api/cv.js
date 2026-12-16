import { request } from './client.js';
import { ApiError } from './errors.js';

export const MAX_CV_BYTES = 5 * 1024 * 1024;
export const CV_TIMEOUT_MS = 40_000;

function validateCvFileBeforeUpload(file) {
  if (!file || typeof file.size !== 'number') {
    throw new ApiError({
      code: 'VALIDATION_ERROR',
      userMessage: 'Please choose a PDF file to upload.',
    });
  }

  const hasPdfMime = file.type === 'application/pdf';
  const hasPdfExtension = typeof file.name === 'string' && file.name.toLowerCase().endsWith('.pdf');
  const hasNonPdfMime = Boolean(file.type) && !hasPdfMime;

  if ((!hasPdfMime && !hasPdfExtension) || hasNonPdfMime) {
    throw new ApiError({ code: 'UNSUPPORTED_FILE_TYPE' });
  }

  if (file.size <= 0) {
    throw new ApiError({
      code: 'VALIDATION_ERROR',
      userMessage: 'Please select a non-empty PDF file.',
    });
  }

  if (file.size > MAX_CV_BYTES) {
    throw new ApiError({ code: 'FILE_TOO_LARGE' });
  }
}

/**
 * Extracts structured portfolio content from an uploaded PDF CV (`POST /api/cv/extract`).
 * Performs client-side `.pdf` type and `<= 5 MB` size checks before sending any request.
 * Uses a 40s default timeout to cover server extraction (30s) and cold starts.
 *
 * @param {File} file
 * @param {{ signal?: AbortSignal, headers?: Record<string, string>, timeoutMs?: number }} [options]
 * @returns {Promise<object>} Extracted partial portfolio sections matching the API contract.
 * @throws {ApiError} Codes: `VALIDATION_ERROR`, `FILE_TOO_LARGE`, `UNSUPPORTED_FILE_TYPE`,
 * `CV_UNREADABLE`, `AI_RATE_LIMITED`, `AI_FAILED`, `INTERNAL_ERROR`, `NETWORK_ERROR`, `TIMEOUT`, `CANCELLED`.
 */
export async function extractCv(file, { signal, headers, timeoutMs = CV_TIMEOUT_MS } = {}) {
  validateCvFileBeforeUpload(file);

  const formData = new FormData();
  formData.append('cv', file);

  return request('/api/cv/extract', {
    method: 'POST',
    formData,
    signal,
    headers,
    timeoutMs,
  });
}
