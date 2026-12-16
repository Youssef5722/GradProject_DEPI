import { API_BASE } from './config.js';
import { ApiError } from './errors.js';

export const DEFAULT_TIMEOUT_MS = 20_000;

function parseJsonSafe(rawText) {
  if (!rawText) return null;
  try {
    return JSON.parse(rawText);
  } catch {
    return null;
  }
}

function createErrorFromHttpResponse(status, rawText) {
  const parsed = parseJsonSafe(rawText);
  const apiError = parsed && typeof parsed === 'object' ? parsed.error : null;

  if (apiError && typeof apiError.code === 'string') {
    const serverMessage = typeof apiError.message === 'string' ? apiError.message.trim() : '';
    return new ApiError({
      code: apiError.code,
      status,
      userMessage: apiError.code === 'INTERNAL_ERROR' ? undefined : serverMessage || undefined,
    });
  }

  // Non-JSON responses from gateways/proxies (502/503/504 or empty 500 when local backend is down)
  // indicate the upstream API server could not be reached.
  const isUpstreamUnreachable =
    status === 502 || status === 503 || status === 504 || (status === 500 && !rawText.trim());

  return new ApiError({
    code: isUpstreamUnreachable ? 'NETWORK_ERROR' : 'INTERNAL_ERROR',
    status,
  });
}

/**
 * Low-level HTTP JSON request helper built on native `fetch` with timeout and cancel support.
 *
 * @param {string} path - API path starting with `/` (e.g. `"/api/ai/about"`).
 * @param {{
 *   method?: string,
 *   json?: unknown,
 *   formData?: FormData,
 *   headers?: Record<string, string>,
 *   signal?: AbortSignal,
 *   timeoutMs?: number,
 * }} [options]
 * @returns {Promise<any>} Parsed JSON response payload.
 * @throws {ApiError} Codes: `VALIDATION_ERROR`, `NOT_FOUND`, `FILE_TOO_LARGE`, `UNSUPPORTED_FILE_TYPE`,
 * `CV_UNREADABLE`, `AI_FAILED`, `AI_RATE_LIMITED`, `INTERNAL_ERROR`, `NETWORK_ERROR`, `TIMEOUT`, `CANCELLED`.
 */
export async function request(
  path,
  { method = 'GET', json, formData, headers, signal, timeoutMs = DEFAULT_TIMEOUT_MS } = {}
) {
  if (signal?.aborted) {
    throw new ApiError({ code: 'CANCELLED', status: null });
  }

  const controller = new AbortController();
  let didTimeout = false;
  let didCancel = false;

  const handleCallerAbort = () => {
    didCancel = true;
    controller.abort();
  };

  if (signal) {
    signal.addEventListener('abort', handleCallerAbort, { once: true });
  }

  const timeoutId =
    typeof timeoutMs === 'number' && timeoutMs > 0
      ? setTimeout(() => {
          didTimeout = true;
          controller.abort();
        }, timeoutMs)
      : null;

  const mergedHeaders = { ...headers };
  let body;

  if (formData !== undefined) {
    // Let the browser generate the multipart boundary automatically.
    delete mergedHeaders['Content-Type'];
    delete mergedHeaders['content-type'];
    body = formData;
  } else if (json !== undefined) {
    mergedHeaders['Content-Type'] = mergedHeaders['Content-Type'] || 'application/json';
    body = JSON.stringify(json);
  }

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method,
      headers: mergedHeaders,
      body,
      signal: controller.signal,
    });

    const rawText = await response.text();

    if (!response.ok) {
      throw createErrorFromHttpResponse(response.status, rawText);
    }

    const data = parseJsonSafe(rawText);
    if (data === null) {
      throw new ApiError({ code: 'INTERNAL_ERROR', status: response.status });
    }
    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (didCancel || signal?.aborted) {
      throw new ApiError({ code: 'CANCELLED', status: null });
    }
    if (didTimeout) {
      throw new ApiError({ code: 'TIMEOUT', status: null });
    }
    throw new ApiError({ code: 'NETWORK_ERROR', status: null });
  } finally {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }
    if (signal) {
      signal.removeEventListener('abort', handleCallerAbort);
    }
  }
}
