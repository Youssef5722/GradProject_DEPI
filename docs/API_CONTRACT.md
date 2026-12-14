# PortfolioGenie — Backend API Contract

**Version:** 1.0 (MVP)  
**Source of Truth:** `docs/SPEC.md`, `docs/DATA_MODEL_DRAFT.md`, `shared/portfolio.schema.json`

The PortfolioGenie backend is a **stateless** Express API. It has no database and no authentication; its sole responsibilities are health reporting, PDF CV extraction, and proxying AI text generation while keeping `GEMINI_API_KEY` on the server.

> **Note on SEO (`settings.seo`):** Per `SPEC.md` (§2 Out of Scope & `FR-EXP-04`), SEO metadata (`title`, `description`, `keywords[]`) is auto-derived on the frontend at HTML download time from `profile.fullName`, `profile.headline`, and `about.text`. There is no backend SEO endpoint in the MVP.

---

## Global Rules

### 1. Base URL & Frontend Environment (`VITE_API_URL`)

- **Local backend dev URL:** `http://localhost:4000` (configurable via `PORT` in `server/.env`, default `4000`).
- **Vite dev proxy:** `client/vite.config.js` already proxies `/api/*` to `http://localhost:4000`.
- **Frontend `VITE_API_URL` convention:** Read `import.meta.env.VITE_API_URL || ''` when building request URLs (e.g., `` `${import.meta.env.VITE_API_URL || ''}/api/ai/about` ``).
  - Leave `VITE_API_URL` unset in local Vite dev so relative `/api/...` paths go through the Vite proxy.
  - Set `VITE_API_URL=http://localhost:4000` (or the deployed API origin) if calling the backend directly without the Vite proxy.

### 2. Standard Error Shape

All non-2xx responses return JSON in this exact shape (`FR-NFR-09` — plain-English actionable messages, never stack traces or internal exceptions):

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Plain-English explanation of what failed and how to fix it."
  }
}
```

### 3. Error Codes & HTTP Statuses

| Code                    | HTTP Status | When it is returned                                                                                           |
| ----------------------- | ----------- | ------------------------------------------------------------------------------------------------------------- |
| `VALIDATION_ERROR`      | `400`       | Missing required fields, invalid JSON, invalid `tone`, insufficient context, empty file, or bad field types.  |
| `NOT_FOUND`             | `404`       | Unknown API route.                                                                                            |
| `FILE_TOO_LARGE`        | `413`       | Uploaded PDF exceeds 5 MB, or JSON request body exceeds 2 MB.                                                 |
| `UNSUPPORTED_FILE_TYPE` | `415`       | Uploaded file is not a valid `.pdf` (`application/pdf` with `%PDF-` header).                                  |
| `CV_UNREADABLE`         | `422`       | Uploaded PDF is blank or scanned/image-only with no extractable text; user should upload a text-based PDF.    |
| `AI_RATE_LIMITED`       | `429`       | Backend rate limit exceeded (60 AI/CV requests per IP per hour in live mode) or upstream Gemini 429 quota.    |
| `AI_FAILED`             | `502`       | Upstream Gemini request failed, timed out (>15 s for AI, >30 s for CV), or returned invalid/malformed output. |
| `INTERNAL_ERROR`        | `500`       | Unexpected server failure.                                                                                    |

### 4. CORS Rules

- Allowed origin(s): configured via `CORS_ORIGIN` in `server/.env` as a single origin or comma-separated list (defaults to `http://localhost:5173`).
- Allowed methods: `GET`, `POST`, `OPTIONS`.
- Allowed headers: `Content-Type`, `X-Stub-Fail`.
- Exposed headers: `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset` (`draft-7` standard rate-limit headers).
- Credentials/cookies are not used (backend is stateless).

### 5. Language Rule

- **English-only content** (`SPEC.md` §2, `DATA_MODEL_DRAFT.md` §1 Rule 8). All inputs and AI-generated outputs are English plain text (no HTML, no Markdown).

### 6. Stub Mode & Error Simulation (`X-Stub-Fail`)

When the backend runs with `STUB_MODE=true` (default in Part 1), all AI and CV endpoints:

1. Validate the request using the exact same rules as real Gemini mode.
2. Simulate AI latency (1–2 seconds).
3. Support the optional request header `X-Stub-Fail` on any AI/CV endpoint (`POST /api/ai/about`, `POST /api/ai/project-description`, `POST /api/cv/extract`) so the frontend can test error UI states:
   - `X-Stub-Fail: AI_FAILED` -> returns `502` with `AI_FAILED`
   - `X-Stub-Fail: AI_RATE_LIMITED` -> returns `429` with `AI_RATE_LIMITED`
   - `X-Stub-Fail: INTERNAL_ERROR` -> returns `500` with `INTERNAL_ERROR`

---

## Endpoints

### 1. `GET /api/health`

Checks that the backend server is up and reports schema version and stub mode status.

#### Request

- **Headers:** None required.
- **Body:** None.

#### Success Response (`200 OK`)

```json
{
  "status": "ok",
  "mode": "stub",
  "schemaVersion": "0.1",
  "stubMode": true,
  "time": "2026-12-11T22:00:00.000Z"
}
```

#### Error Responses

**`500 Internal Server Error` (`INTERNAL_ERROR`):**

```json
{
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "An unexpected internal error occurred. Please try again."
  }
}
```

#### Notes for Frontend

- **Loading time:** Instant (<50 ms).
- **Failure handling:** Treat non-200 or network failure as backend unreachable; manual form editing, preview, and HTML export still work offline in `localStorage`.

---

### 2. `POST /api/ai/about`

Generates a plain-text, first-person About Me summary (80–120 words) from the user's portfolio context and chosen tone (`FR-AI-ABOUT`).

#### Request

- **Headers:**
  - `Content-Type: application/json` (required)
  - `X-Stub-Fail: AI_FAILED | AI_RATE_LIMITED | INTERNAL_ERROR` (optional, stub mode only)
- **Body Limits:** Max JSON body `2mb`.
- **Body Fields:**

| Field              | Type   | Required | Limits / Validation                                                                                                                                    |
| ------------------ | ------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `tone`             | string | **Yes**  | Must be one of `"Professional"`, `"Friendly"`, `"Confident"`, `"Concise"` (`FR-AI-ABOUT-01`).                                                          |
| `profile`          | object | No\*     | Optional object.                                                                                                                                       |
| `profile.fullName` | string | No       | Max 120 characters.                                                                                                                                    |
| `profile.headline` | string | No\*     | Max 200 characters.                                                                                                                                    |
| `skills`           | array  | No\*     | Max 20 skill groups (up to 100 items total). Matches `skills[]` shape: `{ category?: string, items: [{ name: string }] }` (`id` and `level` optional). |
| `experience`       | array  | No\*     | Max 20 items. Uses `role` (string, max 120), `company` (string, max 120), `highlights` (array of strings, max 10 items, each max 300 chars).           |
| `projects`         | array  | No\*     | Max 20 items. Uses `title` (string, max 150), `techStack` (array of strings, max 30 items, each max 60 chars).                                         |

\* **Minimum context rule (`FR-AI-ABOUT` Edge Cases):** At least ONE of the following must be non-empty: `profile.headline`, at least one skill name in `skills[]`, at least one item in `experience[]`, or at least one item in `projects[]`. Otherwise returns `400 VALIDATION_ERROR`.

**Request Example:**

```json
{
  "tone": "Friendly",
  "profile": {
    "fullName": "Maya Lin",
    "headline": "Junior Full-Stack Developer"
  },
  "skills": [
    {
      "category": "Frontend",
      "items": [{ "name": "React" }, { "name": "JavaScript (ES6+)" }]
    },
    {
      "category": "Backend",
      "items": [{ "name": "Node.js" }, { "name": "Express.js" }]
    }
  ],
  "experience": [
    {
      "role": "Junior Web Developer",
      "company": "Northstar Civic Tech",
      "highlights": [
        "Implemented accessible multi-step intake forms that reduced submission drop-offs by 18%."
      ]
    }
  ],
  "projects": [
    {
      "title": "StudySprint — Group Study Planner",
      "techStack": ["React", "Node.js", "Express.js", "MongoDB"]
    }
  ]
}
```

#### Success Response (`200 OK`)

```json
{
  "text": "Hi, I'm Maya Lin, a Junior Full-Stack Developer who loves building approachable, accessible web applications with React, Node.js, and Express.js. At Northstar Civic Tech, I worked on multi-step intake forms that improved completion rates and made everyday workflows smoother for users. Through projects like StudySprint, I've enjoyed connecting clean interfaces with reliable REST APIs and MongoDB data models. I'm excited to bring curiosity, solid JavaScript fundamentals, and a collaborative mindset to a product-focused engineering team.",
  "tone": "Friendly",
  "wordCount": 77
}
```

_(Note: Backend guarantees plain text with all Markdown/HTML stripped per `DATA_MODEL_DRAFT.md` §1 Rule 6.)_

#### Error Responses

**`400 Bad Request` (`VALIDATION_ERROR`) — invalid tone or missing context:**

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Tone must be one of: Professional, Friendly, Confident, Concise."
  }
}
```

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Add your headline and at least one skill, experience, or project before generating an About Me summary."
  }
}
```

**`413 Payload Too Large` (`FILE_TOO_LARGE`) — JSON body exceeds 2 MB:**

```json
{
  "error": {
    "code": "FILE_TOO_LARGE",
    "message": "Request payload exceeds the 2 MB size limit."
  }
}
```

**`429 Too Many Requests` (`AI_RATE_LIMITED`):**

```json
{
  "error": {
    "code": "AI_RATE_LIMITED",
    "message": "Too many AI requests. Please wait a bit before trying again, or edit your summary manually."
  }
}
```

**`502 Bad Gateway` (`AI_FAILED`):**

```json
{
  "error": {
    "code": "AI_FAILED",
    "message": "AI summary could not be generated right now. You can retry or write your summary manually."
  }
}
```

**`500 Internal Server Error` (`INTERNAL_ERROR`):**

```json
{
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "An unexpected internal error occurred. Please try again."
  }
}
```

#### Notes for Frontend

- **Loading time:** Expect 1–3 s in stub/normal mode; enforce a client `AbortController` timeout aligned with the 15 s backend timeout (`FR-NFR-01`). Disable the Generate / Regenerate button while in flight to avoid duplicate calls (`FR-AI-ABOUT` Edge Cases).
- **Review flow (`FR-AI-ABOUT-03..04`):** Do NOT overwrite `about.text` automatically on response. Present **Accept**, **Regenerate**, and **Cancel**. On **Accept**, set `about.text = response.text`, `about.source = "ai"`, and `about.tone`. On subsequent manual edits in the textarea, update `about.source = "ai-edited"`.
- **On failure:** Keep existing `about.text` and `about.source` untouched (`FR-NFR-03`). Show the plain-English error message and allow manual editing or retrying.

---

### 3. `POST /api/ai/project-description`

Optimizes a single project's description into 2–3 plain-text sentences (~40–75 words) for readability and developer SEO keywords (`FR-AI-PROJ`).

#### Request

- **Headers:**
  - `Content-Type: application/json` (required)
  - `X-Stub-Fail: AI_FAILED | AI_RATE_LIMITED | INTERNAL_ERROR` (optional, stub mode only)
- **Body Limits:** Max JSON body `2mb`.
- **Body Fields:**

| Field         | Type   | Required | Limits / Validation                                                                                               |
| ------------- | ------ | -------- | ----------------------------------------------------------------------------------------------------------------- |
| `title`       | string | **Yes**  | Non-empty trimmed string, max 150 characters.                                                                     |
| `description` | string | No\*     | Draft project description, max 2,000 characters.                                                                  |
| `highlights`  | array  | No\*     | Array of strings, max 10 items, each max 300 characters.                                                          |
| `role`        | string | No       | User's role in the project, max 120 characters.                                                                   |
| `techStack`   | array  | No       | Array of strings, max 30 items, each max 60 characters.                                                           |
| `tone`        | string | No       | Optional `about.tone` alignment; if provided, must be `"Professional" \| "Friendly" \| "Confident" \| "Concise"`. |

\* **Minimum context rule (`FR-AI-PROJ-01` & Edge Cases):** At least ONE of non-empty `description` OR non-empty `highlights[]` (with at least one non-empty string) is required so the AI does not fabricate project facts.

**Request Example:**

```json
{
  "title": "StudySprint — Group Study Planner",
  "role": "Full-Stack Developer",
  "techStack": ["React", "Node.js", "Express.js", "MongoDB", "Bootstrap"],
  "highlights": [
    "Designed REST endpoints for study rooms, task checklists, and shared session notes.",
    "Added keyboard-friendly task filtering and responsive mobile layouts."
  ],
  "description": "A study planner app for university groups to share notes and track tasks.",
  "tone": "Professional"
}
```

#### Success Response (`200 OK`)

```json
{
  "description": "Built StudySprint — Group Study Planner as Full-Stack Developer using React, Node.js, Express.js, MongoDB, and Bootstrap to help university teams coordinate weekly study tasks and shared session notes. Designed REST endpoints for study rooms and checklists alongside keyboard-friendly filtering and responsive mobile layouts.",
  "wordCount": 46
}
```

_(Note: Backend strips any Markdown/HTML before returning plain text.)_

#### Error Responses

**`400 Bad Request` (`VALIDATION_ERROR`):**

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Provide a project title and at least a short draft description or one highlight before optimizing."
  }
}
```

**`413 Payload Too Large` (`FILE_TOO_LARGE`):**

```json
{
  "error": {
    "code": "FILE_TOO_LARGE",
    "message": "Request payload exceeds the 2 MB size limit."
  }
}
```

**`429 Too Many Requests` (`AI_RATE_LIMITED`):**

```json
{
  "error": {
    "code": "AI_RATE_LIMITED",
    "message": "Too many AI requests. Please wait a bit before trying again, or edit the description manually."
  }
}
```

**`502 Bad Gateway` (`AI_FAILED`):**

```json
{
  "error": {
    "code": "AI_FAILED",
    "message": "Could not optimize this project description right now. Please retry or edit it manually."
  }
}
```

**`500 Internal Server Error` (`INTERNAL_ERROR`):**

```json
{
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "An unexpected internal error occurred. Please try again."
  }
}
```

#### Notes for Frontend

- **Loading time:** Expect 1–3 s in stub/normal mode; 15 s max timeout (`FR-NFR-01`). Disable **Optimize Description** on that project card while in flight.
- **Stale response guard (`FR-AI-PROJ` Edge Cases):** Track the target `project.id` before calling the API; if the user deletes that project while the request is in flight, discard the response.
- **Review flow (`FR-AI-PROJ-02..04`):** Show original `description` side-by-side with `response.description` with **Accept** and **Reject** actions:
  - On **Accept**: set `project.description = response.description` and `project.descriptionSource = "ai-optimized"`.
  - On subsequent manual edit of `project.description`: set `project.descriptionSource = "ai-edited"`.
  - On **Reject**: leave `project.description` and `project.descriptionSource` unchanged.
- **On failure:** Show an inline error alert on that specific project card with a retry button; keep existing description unchanged.

---

### 4. `POST /api/cv/extract`

Accepts a PDF CV upload in memory (`multipart/form-data`), extracts structured portfolio content matching `shared/portfolio.schema.json` (partial portfolio allowed), and discards the PDF bytes immediately (`FR-CV`). Merge/review logic lives on the frontend.

#### Request

- **Headers:**
  - `Content-Type: multipart/form-data` (set automatically by `FormData` / `curl -F`)
  - `X-Stub-Fail: AI_FAILED | AI_RATE_LIMITED | INTERNAL_ERROR` (optional, stub mode only)
- **Form Fields:**

| Field | Type       | Required | Limits / Validation                                                                                     |
| ----- | ---------- | -------- | ------------------------------------------------------------------------------------------------------- |
| `cv`  | File (PDF) | **Yes**  | Single `.pdf` file (`application/pdf`), non-empty (`> 0` bytes), max size **5 MB** (`5,242,880` bytes). |

#### Success Response (`200 OK`)

Returns extracted portfolio content sections (`profile`, `about`, `skills`, `experience`, `education`, `projects`, `certificates`, `languages`, `awards`, `volunteering`, `interests`, `links`). Missing sections are returned as `[]` (or omitted optional fields). `about.source` and `projects[].descriptionSource` are set to `"manual"`.

```json
{
  "profile": {
    "fullName": "Maya Lin",
    "headline": "Junior Full-Stack Developer",
    "email": "maya.lin.dev@example.com",
    "phone": "+1-555-0142",
    "location": {
      "city": "Austin",
      "country": "United States"
    },
    "website": "https://mayalin-dev.example.com",
    "availability": "Open to junior full-stack roles"
  },
  "about": {
    "text": "I am a junior full-stack developer focused on building clean, accessible web applications with React, Node.js, and Express. Over the past two years, I have moved from building small classroom assignments to shipping full-stack projects with REST APIs, database modeling, and responsive interfaces.",
    "source": "manual"
  },
  "skills": [
    {
      "id": "skill-grp-001",
      "category": "Frontend",
      "items": [
        { "id": "skill-001", "name": "React" },
        { "id": "skill-002", "name": "JavaScript (ES6+)" },
        { "id": "skill-003", "name": "HTML5 & CSS3" },
        { "id": "skill-004", "name": "Bootstrap 5" }
      ]
    },
    {
      "id": "skill-grp-002",
      "category": "Backend",
      "items": [
        { "id": "skill-005", "name": "Node.js" },
        { "id": "skill-006", "name": "Express.js" },
        { "id": "skill-007", "name": "REST APIs" },
        { "id": "skill-008", "name": "Python" }
      ]
    }
  ],
  "experience": [
    {
      "id": "exp-001",
      "role": "Junior Web Developer",
      "company": "Northstar Civic Tech",
      "type": "part-time",
      "location": "Austin, TX (Hybrid)",
      "startDate": "2026-02",
      "endDate": null,
      "isCurrent": true,
      "description": "Build and maintain community portal features using React on the front end and Express APIs backed by PostgreSQL.",
      "highlights": [
        "Implemented accessible multi-step intake forms that reduced submission drop-offs by 18%.",
        "Built paginated search endpoints and standardized JSON error responses across 6 API routes."
      ],
      "techUsed": ["React", "Node.js", "Express.js", "PostgreSQL", "Bootstrap"]
    }
  ],
  "education": [
    {
      "id": "edu-001",
      "institution": "Central Valley University",
      "degree": "B.Sc. in Computer Science",
      "fieldOfStudy": "Software Engineering",
      "startDate": "2022-09",
      "endDate": "2026-06",
      "isCurrent": false,
      "grade": "3.7 / 4.0 GPA",
      "description": "Focused on web engineering, relational databases, data structures, and team software projects."
    }
  ],
  "projects": [
    {
      "id": "proj-001",
      "title": "StudySprint — Group Study Planner",
      "description": "A collaborative web app that lets university study groups organize weekly tasks, share reading notes, and track exam milestones in real time. Built with a React front end and an Express REST API backed by MongoDB, it includes role-based room invites and deadline reminders.",
      "descriptionSource": "manual",
      "role": "Full-Stack Developer",
      "techStack": ["React", "Node.js", "Express.js", "MongoDB", "Bootstrap"],
      "highlights": [
        "Designed REST endpoints for study rooms, task checklists, and shared session notes.",
        "Added keyboard-friendly task filtering and responsive mobile layouts."
      ],
      "liveUrl": "https://studysprint-demo.example.com",
      "repoUrl": "https://github.com/mayalin-dev/studysprint",
      "startDate": "2026-01",
      "endDate": null,
      "featured": true
    }
  ],
  "certificates": [
    {
      "id": "cert-001",
      "name": "Meta Front-End Developer Certificate",
      "issuer": "Coursera",
      "issueDate": "2025-04",
      "expiryDate": null,
      "credentialUrl": "https://credentials.example.com/cert-001"
    }
  ],
  "languages": [
    {
      "id": "lang-001",
      "name": "English",
      "proficiency": "native"
    },
    {
      "id": "lang-002",
      "name": "Spanish",
      "proficiency": "conversational"
    }
  ],
  "awards": [
    {
      "id": "award-001",
      "title": "Best Civic Impact Project — Campus Hackathon",
      "issuer": "Central Valley Tech Society",
      "date": "2025-11",
      "description": "Awarded first place among 28 student teams for building an accessible neighborhood transit alerts prototype."
    }
  ],
  "volunteering": [
    {
      "id": "vol-001",
      "role": "Web Workshop Mentor",
      "organization": "CodeBridge Youth Lab",
      "startDate": "2025-02",
      "endDate": null,
      "isCurrent": true,
      "description": "Guided high school students through building their first HTML, CSS, and JavaScript web pages during weekend workshops."
    }
  ],
  "interests": ["Open Source", "Web Accessibility", "Bouldering", "Technical Blogging"],
  "links": [
    {
      "id": "link-001",
      "platform": "github",
      "label": "GitHub",
      "url": "https://github.com/mayalin-dev"
    },
    {
      "id": "link-002",
      "platform": "linkedin",
      "label": "LinkedIn",
      "url": "https://linkedin.com/in/mayalin-dev"
    }
  ]
}
```

_(Note: The actual stub returns the full 12 content sections derived from `shared/mock-portfolio.json` and validates them against `shared/portfolio.schema.json`.)_

#### Error Responses

**`400 Bad Request` (`VALIDATION_ERROR`) — missing file, wrong field name, or 0-byte PDF:**

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please attach a non-empty PDF file in the \"cv\" field."
  }
}
```

**`413 Payload Too Large` (`FILE_TOO_LARGE`) — file > 5 MB:**

```json
{
  "error": {
    "code": "FILE_TOO_LARGE",
    "message": "PDF file exceeds the 5 MB size limit. Please upload a smaller file."
  }
}
```

**`415 Unsupported Media Type` (`UNSUPPORTED_FILE_TYPE`) — non-PDF file or invalid `%PDF-` header:**

```json
{
  "error": {
    "code": "UNSUPPORTED_FILE_TYPE",
    "message": "Only valid PDF files (.pdf) are supported for CV import."
  }
}
```

**`422 Unprocessable Entity` (`CV_UNREADABLE`) — blank or scanned image-only PDF:**

```json
{
  "error": {
    "code": "CV_UNREADABLE",
    "message": "This PDF appears to be blank or scanned as an image with no readable text. Please upload a text-based PDF."
  }
}
```

**`429 Too Many Requests` (`AI_RATE_LIMITED`):**

```json
{
  "error": {
    "code": "AI_RATE_LIMITED",
    "message": "Too many CV extraction requests. Please wait a bit before trying again, or enter your details manually."
  }
}
```

**`502 Bad Gateway` (`AI_FAILED`) — extraction failed or timeout (>30 s):**

```json
{
  "error": {
    "code": "AI_FAILED",
    "message": "Could not extract data from this PDF. You can try another PDF or continue manually."
  }
}
```

**`500 Internal Server Error` (`INTERNAL_ERROR`):**

```json
{
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "An unexpected internal error occurred. Please try again."
  }
}
```

#### Notes for Frontend

- **Client-side pre-checks (`FR-CV-01`):** Reject non-`.pdf` files and files `> 5 MB` in the browser before uploading.
- **Loading & cancel (`FR-CV-02`):** Expect 1.5–2 s in stub mode and up to 30 s in real Gemini mode. Use `AbortController` so the user can cancel mid-upload cleanly without modifying their draft. If `422 CV_UNREADABLE` is returned, show the message prompting the user to upload a text-based PDF or enter details manually.
- **Mandatory review screen (`FR-CV-04..06`):** Do not merge directly into the draft. Present per-item checkboxes + `"overwrite"` toggle for non-empty single fields (`profile.*`, `about`), warn on duplicate `company + role`, `projects[].title`, or `institution + degree`, and update `meta.dataSource` to `"cv"` (if empty draft) or `"mixed"` (if manual data existed).
- **On failure:** Leave existing draft untouched (`FR-NFR-03`) and offer retry or manual entry.

---

## Open Questions

The following details were missing or ambiguous in `docs/SPEC.md` and were resolved with the simplest defaults below so Frontend 1 and Backend Part 2 stay unblocked. Please confirm with the team before Part 2 / frontend integration:

1. **CV Extract Response Wrapper & Partial Schema (`meta` / `settings`):**
   - `SPEC.md` §4.2 ("AI Behavior") specifies returning the 12 content sections (`profile`, `about`, `skills`, `experience`, `education`, `projects`, `certificates`, `languages`, `awards`, `volunteering`, `interests`, `links`), while `shared/portfolio.schema.json` requires `meta`, `settings`, `profile` fields, `about`, and `projects` (`minItems: 1`).
   - **Default picked:** Return the 12 content sections directly as the top-level JSON response (omitting `meta` and `settings`, which the frontend initializes), and validate against a lenient CV schema derived from `shared/portfolio.schema.json` so partial CVs (missing optional fields or `projects: []`) are valid. Confirm whether the frontend expects top-level JSON or `{ portfolio: ... }`.
2. **Multipart Form Field Name for CV Upload:**
   - `SPEC.md` §4.2 does not name the multipart form field.
   - **Default picked:** `cv` (`FormData.append('cv', file)`).
3. **Request/Response Body Structure for `/api/ai/about` and `/api/ai/project-description`:**
   - `SPEC.md` lists the portfolio fields read but does not specify JSON wrapper keys.
   - **Default picked:**
     - `POST /api/ai/about` accepts `{ tone, profile, skills, experience, projects }` and returns `{ text, tone, wordCount }`.
     - `POST /api/ai/project-description` accepts `{ title, description, role, techStack, highlights, tone }` and returns `{ description, wordCount }`.
4. **Optional `tone` on `POST /api/ai/project-description`:**
   - `SPEC.md` §4.5 says project optimization aligns with `about.tone` if set.
   - **Default picked:** Accept an optional `tone` field on `POST /api/ai/project-description` (validated against the 4 tones in `shared/portfolio.schema.json` if provided).
5. **PDF Magic-Byte & Scanned-PDF Checks:**
   - **Resolved in Part 2:** Middleware verifies `%PDF-` magic bytes (`415 UNSUPPORTED_FILE_TYPE`), and empty/scanned PDFs with zero extracted fields return `422 CV_UNREADABLE`.
6. **HTTP Status for `AI_FAILED` on Timeout:**
   - `SPEC.md` (`FR-NFR-01`) sets a 15 s timeout on AI text calls (and 30 s is configured for PDF CV extraction).
   - **Default picked:** Map upstream Gemini errors and timeouts to `502 Bad Gateway` with `code: "AI_FAILED"` so the frontend handles one consistent error code.
7. **Rate Limiter Behavior in `STUB_MODE=true`:**
   - `SPEC.md` (`FR-NFR-02`) specifies per-IP hourly rate limiting (`rateLimit.js`), raised to 60 requests per IP per hour in live mode for smooth usage behind shared NAT/proxies.
   - **Default picked:** Bypass `aiRateLimiter` when `STUB_MODE=true` so frontend devs are not locked out while testing (and can trigger 429 anytime via `X-Stub-Fail: AI_RATE_LIMITED`), while enforcing 60 req/hour/IP when `STUB_MODE=false`.
