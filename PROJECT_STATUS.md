# Project Status

## Current Milestone

M0 — Foundation & Architecture

## Completed Tasks

- **M0-P2-01 — Dashboard Initialization** (P2) — merged into `develop` in PR #3.
  - Initialized the React, TypeScript, and Vite dashboard on port `5173`.
  - Installed React Router and Recharts.
  - Added the modular folder structure, environment configuration, and shared API client.
  - Configured ESLint and Prettier.

- **M0-P2-02 — Shared Dashboard Layout** (P2) — merged into `develop` in PR #4.
  - Added shared dashboard navigation and layout.
  - Added placeholder pages for the planned dashboard routes.
  - Added reusable statistic cards, loading, error, empty states, and a period filter.

  - **M0-P2-03 — Demo Website Initialization** (P2) — merged into `develop` in PR #6.
  - Created a standalone React, TypeScript, and Vite storefront on port `5174`.
  - Added React Router, the store layout, and the planned page routes.
  - Prepared static sample product data.
  - Documented local setup and startup commands.

- **M0-P1-01 — Backend Initialization** (P1) — merged into `develop` in PR #8.
  - Initialized the Node.js backend with Express and TypeScript.
  - Added `backend/package.json` scripts for development, build, and start, plus `backend/tsconfig.json`.
  - Created `backend/src/app.ts` with CORS and JSON middleware, 404 responses, centralized error handling, and `GET /api/health`.
  - Created `backend/src/server.ts` to start the server on port `3000`; the health endpoint returns HTTP 200.
  - Added a backend `.gitignore` for `node_modules/` and `dist/`.

- **M0-P1-02 — Database Setup** (P1) — implementation complete on `feature/database-setup`; PR review and merge are pending.
  - Added PostgreSQL 17 local development configuration through Podman Desktop using `podman compose` with the root `docker-compose.yml`, plus `backend/.env.example`.
  - Installed and configured Prisma 7 with the PostgreSQL driver adapter, `backend/prisma.config.ts`, and `backend/prisma/schema.prisma`.
  - Defined the `Website`, `Session`, and `Event` models, event type enum, relations, and indexes.
  - Added the initial migration under `backend/prisma/migrations/` and an idempotent seed for the `demo-store` website.
  - Added the Prisma database client in `backend/src/db/prisma.ts`; configured generation before the backend build and ignored the generated client directory.
  - Verified schema validation, migration status (`Database schema is up to date!`), seed execution, Prisma Studio startup, and successful backend build.
  - `npm audit` reports a high-severity ReDoS advisory in `effect@3.20.0`, resolved through Prisma dependencies. No forced downgrade was applied; review this finding with the team before merge.
  - Confirm the schema and event types align with the shared M0-C-02 contracts before merge.

## Next Tasks

- **P2: M0-P2-04 — Frontend Development Environment**
