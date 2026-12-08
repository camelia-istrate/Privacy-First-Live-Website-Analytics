# Project Status

## Current Milestone

M1 — Event Collection & Demo Website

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

- **M0-P1-04 — Backend Development Environment** (P1) — merged into `develop` in PR #12.
  - Configured ESLint and Prettier, including lint and formatting scripts.
  - Added environment-based port configuration and documented `PORT` and `DATABASE_URL` in `backend/.env.example`.
  - Added a Podman-compatible backend Dockerfile and `.dockerignore`; successfully built the backend image with Podman.
  - Added Vitest and Supertest coverage for the health endpoint and 404 response; both tests pass.
  - Added backend setup instructions, including Podman commands and the `/api/health` and `/api/docs` routes.
  - Verified lint, format check, tests, and TypeScript compilation during the container image build.

- **M1-P1-01 — Event Validation** (P1) — implementation complete on `feature/event-validation`; review and merge are pending.
  - Added Zod as a backend dependency and defined the event payload schema and inferred TypeScript type.
  - Validates UUIDs, website ID format, event type, sanitized path, referrer domain, and UTC ISO timestamp; rejects extra fields.
  - Added 9 schema tests; all pass. TypeScript build succeeds.

## Next Tasks

- **P1: M1-P1-02 — Session Management Backend** (`feature/session-management`); depends on M0-P1-02 and M1-P1-01.
- **P2: M1-P2-01 — Product Catalog** (`feature/product-catalog`); depends on M0-P2-03.
