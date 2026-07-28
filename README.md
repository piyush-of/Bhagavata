# Bhagavata

A Bhagavad Gita study & meditation companion — browse all **18 chapters and
700 verses** (Sanskrit, transliteration, English & Hindi translation), get a
deterministic verse of the day, bookmark verses you want to revisit, and log
meditation sessions with streaks and stats.

Built as a MERN app: **Express 5 + Mongoose** backend, **React 19 + Vite**
frontend.

> This repo started as an MVP and was hardened/expanded end-to-end following
> [`BHAGAVATA_UPGRADE_ROADMAP.md`](./BHAGAVATA_UPGRADE_ROADMAP.md) — real
> auth with refresh tokens, input validation, rate limiting, a real 700-verse
> dataset, search/pagination, tests, Docker, and CI. See
> [What changed](#what-changed-from-the-original-mvp) for specifics.

---

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Running with Docker Compose](#running-with-docker-compose)
- [API overview](#api-overview)
- [Testing](#testing)
- [Project structure](#project-structure)
- [The verse dataset](#the-verse-dataset)
- [What changed from the original MVP](#what-changed-from-the-original-mvp)
- [Known limitations / honest gaps](#known-limitations--honest-gaps)
- [Roadmap](#roadmap)

---

## Features

- **Email/password auth** with short-lived access tokens + httpOnly refresh
  cookies (silent refresh on the frontend, so sessions don't die every hour)
- **Verse library** — all 18 chapters, browse by chapter with pagination, or
  full-text search across translations
- **Deterministic verse of the day** — same verse for every visitor on a
  given calendar day (a date hash, not `Math.random()`), so it's repeatable
  and testable
- **Bookmarks** — save verses to revisit later
- **Meditation timer** — 5/10/15/20-minute presets, sessions logged
  automatically, with a stats view (total minutes, sessions this week/month,
  current streak)
- **Profile** — edit display name, toggle theme preference, delete account
- **Dark / light theme**, toast notifications, loading/error/empty states on
  every data-fetching page
- **API docs** at `/api/docs` (Swagger UI) and a real `/api/health` check

## Tech stack

| Layer      | Choice                                                             |
|------------|---------------------------------------------------------------------|
| Backend    | Node.js, Express 5, Mongoose, Zod, JWT, bcrypt, Helmet, express-rate-limit |
| Frontend   | React 19, Vite, React Router 7, Framer Motion, Lucide icons          |
| Testing    | Jest + Supertest + mongodb-memory-server (backend), Vitest + React Testing Library (frontend) |
| Docs       | Swagger / OpenAPI (`swagger-jsdoc` + `swagger-ui-express`)           |
| DevOps     | Docker, Docker Compose, GitHub Actions CI                            |

---

## Getting started

### Prerequisites
- Node.js 20+
- MongoDB running locally (or a MongoDB Atlas connection string), **unless**
  you use Docker Compose (see below), in which case Mongo is provided for you.

### 1. Backend

```bash
cd backend
cp .env.example .env
# edit .env — set real JWT_SECRET / JWT_REFRESH_SECRET / MONGODB_URI
# generate secrets with:
#   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

npm install
npm run seed   # loads all 18 chapters / 700 verses into MongoDB
npm run dev    # starts on http://localhost:5000
```

The server **refuses to start** if `JWT_SECRET`, `JWT_REFRESH_SECRET`, or
`MONGODB_URI` are missing or left as placeholder values — this replaces the
original MVP's silent fallback to a hardcoded `'secret123'` secret.

### 2. Frontend

```bash
cd frontend
cp .env.example .env   # VITE_API_URL, defaults to http://localhost:5000/api
npm install
npm run dev             # starts on http://localhost:5173
```

Open `http://localhost:5173`, sign up, and you're in.

## Environment variables

**`backend/.env`**

| Var | Required | Notes |
|---|---|---|
| `MONGODB_URI` | yes | Mongo connection string |
| `JWT_SECRET` | yes | Access-token signing secret — must not be a placeholder |
| `JWT_REFRESH_SECRET` | yes | Separate secret for refresh tokens |
| `PORT` | no | Default `5000` |
| `ACCESS_TOKEN_TTL` | no | Default `15m` |
| `REFRESH_TOKEN_TTL` / `REFRESH_TOKEN_TTL_MS` | no | Default `7d` / 7 days in ms |
| `CORS_ORIGIN` | no | Default `http://localhost:5173` |
| `BCRYPT_SALT_ROUNDS` | no | Default `12` |

**`frontend/.env`**

| Var | Required | Notes |
|---|---|---|
| `VITE_API_URL` | no | Default `http://localhost:5000/api` |

## Running with Docker Compose

```bash
cp .env.example .env   # set JWT_SECRET / JWT_REFRESH_SECRET at the repo root
docker compose up --build
```

This spins up MongoDB, the backend (port `5000`), and the frontend served via
nginx (port `5173`). Seed the database once the containers are healthy:

```bash
docker compose exec backend npm run seed
```

## API overview

Full interactive docs live at `http://localhost:5000/api/docs` once the
server is running. Highlights:

| Method & path | Auth | Description |
|---|---|---|
| `POST /api/auth/signup` | – | Create an account |
| `POST /api/auth/login` | – | Log in |
| `POST /api/auth/refresh` | cookie | Rotate the refresh token, issue a new access token |
| `POST /api/auth/logout` | – | Clear the session |
| `GET/PATCH/DELETE /api/auth/me` | bearer | Profile read/update/delete |
| `GET /api/shlokas/daily` | – | Deterministic verse of the day |
| `GET /api/shlokas?chapter=&q=&page=&limit=` | – | Paginated verse list, optional chapter filter and full-text search |
| `GET /api/shlokas/chapters` | – | All chapter summaries |
| `GET /api/shlokas/chapters/:num` | – | One chapter + its verses (paginated) |
| `POST /api/shlokas/:id/bookmark` | bearer | Toggle a bookmark |
| `GET /api/users/me/bookmarks` | bearer | List saved verses |
| `POST /api/meditations` | bearer | Log a session |
| `GET /api/meditations` | bearer | Session history |
| `GET /api/meditations/stats` | bearer | Totals, weekly/monthly minutes, current streak |
| `GET /api/health` | – | Health check (checks DB connectivity too) |

Every error response has the shape `{ "error": { "code": "...", "message": "...", "details"?: [...] } }`.

## Testing

```bash
# Backend — Jest + Supertest against an in-memory MongoDB
cd backend && npm test

# Frontend — Vitest + React Testing Library
cd frontend && npm test
```

Backend tests cover signup/login/refresh, verse pagination/search/bookmarking,
and meditation logging/stats. Frontend tests cover `ProtectedRoute` and the
shared loading/error/empty state components.

> **Note on this repo's own dev history:** the backend test suite depends on
> `mongodb-memory-server`, which downloads a MongoDB binary on first run. In
> a network-restricted sandbox that download can fail — the tests are
> written and the app has been verified to boot cleanly with all routes
> mounted, but weren't executed against a live database in that environment.
> They run normally in CI (see `.github/workflows/ci.yml`) and on any dev
> machine with normal internet access.

## Project structure

```
Bhagavata/
├── backend/
│   ├── app.js              # Express app factory (testable, no DB/listen side effects)
│   ├── server.js            # boots: env check → DB connect → listen
│   ├── config/env.js        # fail-fast env validation
│   ├── middleware/          # auth, validate (Zod), errorHandler, rateLimiter
│   ├── models/               # User, Chapter, Shloka, Meditation
│   ├── routes/                # auth, shlokas, meditations, users, health
│   ├── schemas/               # Zod request schemas
│   ├── utils/tokens.js       # access/refresh token signing & hashing
│   ├── docs/swagger.js       # OpenAPI spec generation
│   ├── data/gita.json         # the full 18-chapter / 700-verse dataset
│   ├── seed.js                 # idempotent DB seeding from data/gita.json
│   └── tests/                  # Jest + Supertest
├── frontend/
│   ├── src/api/                # fetch client + per-resource API modules
│   ├── src/context/            # Auth, Theme, Toast providers
│   ├── src/components/         # shared UI (NavHeader, ThemeToggle, ui/ kit)
│   ├── src/pages/               # Welcome, Login, Home, Library, ChapterDetail,
│   │                            # Bookmarks, Profile, Timer
│   └── src/test/                # Vitest + Testing Library
├── docker-compose.yml
└── .github/workflows/ci.yml
```

## The verse dataset

`backend/data/gita.json` contains all **18 chapters / 700 verses** — Sanskrit
(Devanagari), IAST transliteration, English translation, and Hindi
translation for every single verse — normalized from the MIT-licensed
[`divine-books`](https://www.npmjs.com/package/divine-books) npm package.
This replaces the original MVP's Wikipedia-scraping `seed.js`, which only
ever produced chapter summaries and no real verse text. See
`backend/data/README.md` for the exact shape and provenance.

## What changed from the original MVP

Everything below was implemented against the codebase in this repo, in line
with `BHAGAVATA_UPGRADE_ROADMAP.md`:

**Security & correctness (Phase 1)**
- Boot-time env validation — no more silent `'secret123'` fallback
- Every route validated with Zod; centralized error handler with a
  consistent `{ error: { code, message } }` shape
- `helmet`, rate limiting on auth endpoints, `morgan` request logging
- Refresh-token auth (short-lived access token + rotated httpOnly refresh
  cookie) instead of a single 1-hour JWT with no renewal
- Frontend API layer (`src/api/`) replacing scattered hardcoded
  `fetch('http://localhost:5000/...')` calls; base URL now comes from
  `VITE_API_URL`

**Real content & features (Phase 2)**
- Real 700-verse dataset (see above) replacing the Wikipedia scraper
- Deterministic daily verse, chapter browsing with pagination, full-text
  search, bookmarks

**UX completeness (Phase 3)**
- Loading/error/empty states on every data-fetching page
- Toast notifications, dark/light theme (persisted per-account),
  profile page with delete-account flow, accessible icon-only buttons
  (`aria-label`s throughout)

**Engineering rigor (Phase 4)**
- Jest + Supertest backend tests, Vitest + RTL frontend tests
- ESLint + Prettier configured for both apps (zero warnings)
- Swagger/OpenAPI docs at `/api/docs`; `/api/health` distinct from the
  legacy `/api/ping`
- Dockerfiles for both apps + `docker-compose.yml` (one command to run
  Mongo + backend + frontend); GitHub Actions CI (lint → test → build)
- `CONTRIBUTING.md`, this README

## Known limitations / honest gaps

Being upfront about what this pass didn't (fully) do:

- **No live cloud deployment.** Dockerfiles, compose, and CI are in place,
  but nothing has actually been deployed to Render/Vercel/Atlas — you'll
  need your own accounts and secrets for that.
- **Backend test suite wasn't executed against a live database in this
  environment** (see [Testing](#testing)) — written, boot-verified, but not
  run end-to-end here due to a network-restricted sandbox. Run `npm test` in
  `backend/` yourself to confirm; it's designed to pass in CI.
- **TypeScript migration** (a Phase 4 stretch item) was not done — the
  backend and frontend are still JS. This is a reasonable next step if you
  want it.
- **Playwright e2e tests, PWA support, audio narration, i18n, and an admin
  dashboard** (all Phase 4/stretch items) were not implemented.
- **Husky/lint-staged pre-commit hooks** were not wired up — `npm run lint`
  and `npm test` are enforced in CI instead.

## Roadmap

See [`BHAGAVATA_UPGRADE_ROADMAP.md`](./BHAGAVATA_UPGRADE_ROADMAP.md) for the
original phased plan and the stretch goals not yet tackled (PWA, audio
narration, admin dashboard, i18n, analytics).
