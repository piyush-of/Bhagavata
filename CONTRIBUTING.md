# Contributing to Bhagavata

Thanks for considering a contribution! This is a small MERN project — the
workflow is intentionally lightweight.

## Getting set up
See the [README](./README.md#getting-started) for local setup, environment
variables, and running with Docker Compose.

## Before opening a PR
- `npm run lint` and `npm test` in both `backend/` and `frontend/` should pass.
- `npm run format` (Prettier) if your editor doesn't do it on save.
- Keep commits focused — one logical change per commit where practical.

## Code style
- Backend: CommonJS, Express 5, Mongoose. Validate every route input with
  Zod (`schemas/`). Throw `ApiError` instances rather than hand-rolling
  `res.status().json()` error responses — the central error handler takes
  care of the response shape.
- Frontend: functional components + hooks. All network calls go through
  `src/api/` — don't call `fetch` directly from a page/component.

## Reporting bugs / suggesting features
Open an issue with steps to reproduce (for bugs) or the problem you're
trying to solve (for features). PRs are welcome without a prior issue for
small, obvious fixes.
