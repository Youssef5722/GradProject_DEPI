/**
 * Plain-English, actionable user messages keyed by API and client error codes.
 */
export const ERROR_MESSAGES = {
  VALIDATION_ERROR:
    'Some input details are missing or invalid. Please check your entries and try again.',
  NOT_FOUND: 'The requested API endpoint could not be found.',
  FILE_TOO_LARGE: 'This PDF is over the 5 MB limit. Please choose a smaller PDF file.',
  UNSUPPORTED_FILE_TYPE: 'Only valid PDF files (.pdf) are supported for CV import.',
  CV_UNREADABLE:
    "We couldn't read text from this PDF. Please upload a text-based PDF (not a scan or image).",
  AI_FAILED: 'AI could not complete this request right now. Please try again or edit manually.',
  AI_RATE_LIMITED:
    'Too many AI requests right now. Please wait a bit before trying again, or edit manually.',
  INTERNAL_ERROR: 'Something went wrong on the server. Please try again in a moment.',
  NETWORK_ERROR: "Can't reach the server. Check your connection and try again.",
  TIMEOUT: 'The request timed out (the server may be waking up). Please try again.',
  CANCELLED: 'Request was cancelled.',
};

const RETRYABLE_CODES = new Set([
  'AI_FAILED',
  'AI_RATE_LIMITED',
  'NETWORK_ERROR',
  'TIMEOUT',
  'INTERNAL_ERROR',
]);

/**
 * Normalized API/client error carrying a contract error code, HTTP status,
 * plain-English user message, and retryability hint.
 */
export class ApiError extends Error {
  /**
   * @param {{
   *   code: string,
   *   status?: number | null,
   *   userMessage?: string,
   *   message?: string,
   *   retryable?: boolean,
   * }} options
   */
  constructor({ code, status = null, userMessage, message, retryable }) {
    const resolvedMessage = userMessage || ERROR_MESSAGES[code] || ERROR_MESSAGES.INTERNAL_ERROR;
    super(message || resolvedMessage);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.userMessage = resolvedMessage;
    this.retryable = typeof retryable === 'boolean' ? retryable : RETRYABLE_CODES.has(code);
  }
}

/**
 * Type guard for ApiError instances.
 * @param {unknown} error
 * @returns {boolean}
 */
export function isApiError(error) {
  return (
    error instanceof ApiError ||
    (Boolean(error) &&
      typeof error === 'object' &&
      error.name === 'ApiError' &&
      typeof error.code === 'string')
  );
}

/**
 * Extracts a safe, plain-English error message from any thrown value.
 * @param {unknown} error
 * @returns {string}
 */
export function getErrorMessage(error) {
  if (isApiError(error)) {
    return error.userMessage;
  }
  if (error instanceof Error && typeof error.message === 'string' && error.message.trim()) {
    return error.message.trim();
  }
  return ERROR_MESSAGES.INTERNAL_ERROR;
}
