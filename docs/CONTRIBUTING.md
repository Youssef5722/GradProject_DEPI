# Contributing to PortfolioGenie

Keep changes small, readable, and easy for teammates to review.

## Git Workflow

- **Never push directly to `main`.**
- Create a feature branch from `main` using one of these prefixes:
  - `feat/...`
  - `fix/...`
  - `chore/...`
  - `docs/...`
- Use [Conventional Commits](https://www.conventionalcommits.org/) for commit messages (`feat:`, `fix:`, `chore:`, `docs:`).
- Open a Pull Request, get at least **one review approval**, then merge.

## Rules

- **Do not change the Draft/Spec contract** (`shared/` or `docs/data-contract.md`) without telling the team first.
- **Never commit `.env` or any API key.** Copy `server/.env.example` to `server/.env` locally.
- Run `npm run lint` and `npm run format:check` before opening a PR.
- Keep `client/src/renderer/` free of Bootstrap, Router, and Builder state imports.
