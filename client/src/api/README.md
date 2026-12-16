# Frontend API Client (`client/src/api`)

Single module for backend requests (`VITE_API_URL || ''` — same-origin via Vite `/api` proxy in dev).

## Usage

```js
import { generateAbout, optimizeProjectDescription, extractCv, isApiError } from '../api';

// About Me & Project Description
const about = await generateAbout({ tone: 'Friendly', profile, skills, experience, projects });
const proj = await optimizeProjectDescription({ title, description, techStack, highlights, tone });

// PDF CV Extract with cancel support (40s default timeout)
const controller = new AbortController();
const extracted = await extractCv(pdfFile, { signal: controller.signal });
// controller.abort() -> throws ApiError with code === 'CANCELLED'
```

## Error Handling

```js
try {
  await generateAbout(payload);
} catch (err) {
  if (isApiError(err)) {
    if (err.code === 'CANCELLED') return; // user cancelled; ignore silently
    showBanner(err.userMessage, { canRetry: err.retryable });
  }
}
```

Codes: `VALIDATION_ERROR`, `FILE_TOO_LARGE`, `UNSUPPORTED_FILE_TYPE`, `CV_UNREADABLE`, `AI_FAILED`, `AI_RATE_LIMITED`, `INTERNAL_ERROR`, `NETWORK_ERROR`, `TIMEOUT`, `CANCELLED`.

## Testing Stub Error States (`X-Stub-Fail`)

When the backend runs with `STUB_MODE=true`, pass `headers: { 'X-Stub-Fail': ... }` (`AI_FAILED` | `AI_RATE_LIMITED` | `INTERNAL_ERROR`) in options to test error UI without editing the server:

```js
await generateAbout(payload, { headers: { 'X-Stub-Fail': 'AI_RATE_LIMITED' } });
```
