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

- **M0-P1-02 — Database Setup** (P1) — merged into `develop` in PR #9.
  - Configured local PostgreSQL 17 through Podman Desktop and `podman compose`, with connection settings in `backend/.env.example`.
  - Installed and configured Prisma 7 and the PostgreSQL driver adapter.
  - Added the `Website`, `Session`, and `Event` models, event type enum, relations, and indexes in `backend/prisma/schema.prisma`.
  - Added the initial PostgreSQL migration and an idempotent seed for the `demo-store` website.
  - Added the Prisma database client in `backend/src/db/prisma.ts`, generation before build, and a Git ignore rule for generated client files.
  - Verified schema validation, migration status (`Database schema is up to date!`), seed execution, Prisma Studio startup, and a successful backend build.
  - The Prisma dependency tree reported a high-severity `effect@3.20.0` advisory; `npm audit fix --force` was not run because it proposed a Prisma downgrade.

- **M0-P1-03 — API Documentation Setup** (P1) — implementation complete on `feature/api-documentation`; PR review and merge are pending.
  - Added Swagger UI at `/api/docs`.
  - Documented `GET /api/health` and defined reusable OpenAPI response schemas.
  - Verified the backend build and confirmed Swagger UI loads successfully.
  - `npm audit` reports 3 high-severity vulnerabilities through Prisma's transitive `effect` dependency (`GHSA-7589-6fvf-x4pw`). The suggested `npm audit fix --force` would downgrade Prisma to `6.12.0`; it was not run.

## Next Tasks

- **P2: M0-P2-04 — Frontend Development Environment**
