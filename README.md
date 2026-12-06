# PortfolioGenie

PortfolioGenie helps beginner developers build a personal portfolio website through a guided multi-step builder (or CV upload) with AI-assisted writing.
Live previews let you inspect the portfolio across desktop, tablet, and mobile viewports before exporting.
The finished portfolio can be exported as a single standalone HTML file.

## Requirements

- Node.js **20 or higher** (see `.nvmrc`)
- npm (comes with Node.js)

## Quick Start

```bash
npm install
cp server/.env.example server/.env
npm run dev
```

- Client runs on `http://localhost:5173`
- Server runs on `http://localhost:4000` (proxied from `/api` on the client)

## Scripts

| Script                 | Description                               |
| ---------------------- | ----------------------------------------- |
| `npm run dev`          | Start client and server concurrently      |
| `npm run dev:client`   | Start only the Vite React client          |
| `npm run dev:server`   | Start only the Express server (`--watch`) |
| `npm run build`        | Build the client for production           |
| `npm run lint`         | Run ESLint across the monorepo            |
| `npm run lint:fix`     | Run ESLint and auto-fix issues            |
| `npm run format`       | Format all files with Prettier            |
| `npm run format:check` | Check Prettier formatting without writing |

## Folder Overview

- `client/` — React + Vite frontend (`builder/`, `renderer/`, `preview/`, `pages/`, `hooks/`)
- `server/` — Express API backend (`config/`, `routes/`, `services/`, `middleware/`)
- `shared/` — `@pg/shared` constants and Draft/Spec schemas used by both client and server
- `docs/` — Team documentation

## Docs

- [Contributing Guide](./docs/CONTRIBUTING.md)
- [Data Contract](./docs/data-contract.md)
