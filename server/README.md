# PortfolioGenie Backend (`@pg/server`)

Stateless Express proxy for health checks, PDF CV extraction, and Gemini-powered text generation. See [docs/API_CONTRACT.md](../docs/API_CONTRACT.md) for the complete request/response specification.

## Running the backend

From the repository root:

```bash
npm install
cp server/.env.example server/.env
npm run dev:server
```

Or run both frontend and backend together:

```bash
npm run dev
```

By default the server listens on `http://localhost:4000` with `STUB_MODE=true` (returning simulated AI responses after 1–2 seconds without needing a `GEMINI_API_KEY`).

### Environment variables

| Variable         | Default                 | Description                                                       |
| ---------------- | ----------------------- | ----------------------------------------------------------------- |
| `PORT`           | `4000`                  | HTTP port for the Express server                                  |
| `STUB_MODE`      | `true`                  | When `true`, AI/CV endpoints return stubbed responses             |
| `CORS_ORIGIN`    | `http://localhost:5173` | Allowed CORS origin(s), comma-separated (Vite dev + deployed URL) |
| `GEMINI_API_KEY` | `""`                    | Server-side Gemini API key (required when `STUB_MODE=false`)      |
| `GEMINI_MODEL`   | `gemini-3.5-flash-lite` | Gemini model ID used when `STUB_MODE=false`                       |

## Testing the stub with curl

> **Windows PowerShell note:** Use `curl.exe` instead of `curl` (PowerShell aliases `curl` to `Invoke-WebRequest`), or run these commands in Git Bash / WSL.

### 1. Health check (`GET /api/health`)

```bash
curl -i http://localhost:4000/api/health
```

### 2. Generate About Me (`POST /api/ai/about`)

```bash
curl -i -X POST http://localhost:4000/api/ai/about \
  -H "Content-Type: application/json" \
  -d '{
    "tone": "Friendly",
    "profile": {
      "fullName": "Maya Lin",
      "headline": "Junior Full-Stack Developer"
    },
    "skills": [
      {
        "category": "Frontend",
        "items": [{ "name": "React" }, { "name": "JavaScript (ES6+)" }]
      }
    ],
    "projects": [
      {
        "title": "StudySprint",
        "techStack": ["React", "Node.js", "Express.js"]
      }
    ]
  }'
```

### 3. Optimize Project Description (`POST /api/ai/project-description`)

```bash
curl -i -X POST http://localhost:4000/api/ai/project-description \
  -H "Content-Type: application/json" \
  -d '{
    "title": "StudySprint — Group Study Planner",
    "role": "Full-Stack Developer",
    "techStack": ["React", "Node.js", "Express.js", "MongoDB"],
    "highlights": [
      "Designed REST endpoints for study rooms and task checklists.",
      "Added keyboard-friendly filtering and responsive mobile layouts."
    ],
    "description": "A study planner app for university groups.",
    "tone": "Professional"
  }'
```

### 4. Extract CV from PDF (`POST /api/cv/extract`)

Create a tiny dummy PDF if you do not have one handy, then upload it in the `cv` field:

```bash
printf '%%PDF-1.4\n%%Stub test file\n' > /tmp/sample-cv.pdf
curl -i -X POST http://localhost:4000/api/cv/extract \
  -F "cv=@/tmp/sample-cv.pdf;type=application/pdf"
```

### 5. Simulate AI / server errors (`X-Stub-Fail`)

Any AI or CV endpoint supports `X-Stub-Fail: AI_FAILED | AI_RATE_LIMITED | INTERNAL_ERROR` when `STUB_MODE=true`:

```bash
curl -i -X POST http://localhost:4000/api/ai/about \
  -H "Content-Type: application/json" \
  -H "X-Stub-Fail: AI_RATE_LIMITED" \
  -d '{
    "tone": "Professional",
    "profile": { "headline": "Junior Full-Stack Developer" }
  }'
```

## Deploying (Render)

A Blueprint file is included at [render.yaml](../render.yaml) for deploying the backend as a Render Web Service.

### Render settings

- **Root Directory:** `.` (repository root, required so npm workspaces resolve `@pg/shared`)
- **Build Command:** `npm ci --omit=dev`
- **Start Command:** `npm start` (runs `node src/index.js` inside `server/`, reading `PORT` from the environment)
- **Health Check Path:** `/api/health`

### Required environment variables on Render

| Variable         | Value / Notes                                                                             |
| ---------------- | ----------------------------------------------------------------------------------------- |
| `NODE_ENV`       | `production`                                                                              |
| `STUB_MODE`      | `false`                                                                                   |
| `GEMINI_API_KEY` | Your Gemini API key (mark as secret in Render Dashboard; never commit to git)             |
| `GEMINI_MODEL`   | `gemini-3.5-flash-lite`                                                                   |
| `CORS_ORIGIN`    | Comma-separated allowed origins, e.g. `https://your-app.vercel.app,http://localhost:5173` |

> **Free-tier cold-start note:** Render's free web service spins down after idle periods. The first request after idle can take **~30–60 seconds** while the container wakes up, so the frontend should show a loading indicator on initial `/api/health` or AI/CV requests.
