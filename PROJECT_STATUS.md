# Project Status

## Current Milestone

M5 — Testing & Final Delivery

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

- **M0-P2-04 — Frontend Development Environment** (P2) — merged into `develop` in PR #17.
  - Added container build definitions and ignore files for the dashboard and demo website.
  - Configured Vitest and Testing Library setup in both frontend applications.
  - Added a dashboard connection indicator backed by `GET /api/health` and the configured API origin.
  - Documented startup and verification commands for both frontend applications.

- **M0-P1-01 — Backend Initialization** (P1) — merged into `develop` in PR #8.
  - Initialized the Node.js backend with Express and TypeScript.
  - Added backend scripts for development, build, and start, plus TypeScript configuration.
  - Added CORS and JSON middleware, 404 responses, centralized error handling, and `GET /api/health`.
  - Added the server entry point and backend ignore rules.

- **M0-P1-02 — Database Setup** (P1) — merged into `develop` in PR #9 and PR #14.
  - Configured local PostgreSQL 17 through Podman Compose and added Prisma 7 with its PostgreSQL adapter.
  - Added the `Website`, `Session`, and `Event` models, relations, indexes, initial migration, and idempotent demo seed.
  - Added the Prisma client and generated-client build/ignore configuration.
  - Verified schema validation, migration status, seed execution, Prisma Studio startup, and backend build.

- **M0-P1-03 — API Documentation Setup** (P1) — merged into `develop` in PR #13.
  - Added Swagger UI at `/api/docs`.
  - Documented `GET /api/health` and defined reusable OpenAPI response schemas.

- **M0-P1-04 — Backend Development Environment** (P1) — merged into `develop` in PR #12.
  - Configured ESLint and Prettier, including lint and formatting scripts.
  - Added environment-based port configuration and documented `PORT` and `DATABASE_URL`.
  - Added a Podman-compatible backend Dockerfile and `.dockerignore`.
  - Added Vitest and Supertest coverage for health and 404 responses.
  - Added backend setup instructions and verified lint, formatting, tests, and TypeScript compilation.

- **M0-C-03 — Docker Compose Integration** — completed.
  - Configured PostgreSQL, backend, dashboard, and demo website in Compose.
  - Added service ports, environment variables, PostgreSQL volume, and service dependencies.
  - Documented Compose startup, migration, seed, log, and shutdown commands in the README.
  - Verified Compose configuration, service startup, database migration and seed, API health, Swagger, dashboard connectivity, and demo website.

- **M0-C-04 — Shared Synthetic Data** — merged into `develop` in PR #20.
  - Added an optional seed for `demo-store` with 5 sessions, 29 events, and 19 page views.
  - Verified that rerunning the seed inserts no duplicates and that the funnel is 5 → 4 → 3 → 2 → 1 (20% conversion).

- **M0-C-05 — Foundation Integration Test** — P1 and P2 confirmed local startup on their machines.
  - P2 verified PostgreSQL migration and seed with Podman, Swagger UI, the dashboard's `API connected` indicator, and the demo website.

- **M1-P1-01 — Event Validation** (P1) — merged into `develop` in PR #15.
  - Added Zod and defined the event payload schema and inferred TypeScript type.
  - Validates UUIDs, website ID format, event type, sanitized path, referrer domain, and UTC ISO timestamp; rejects extra fields.
  - Added 9 schema tests.

- **M1-P1-02 — Session Management Backend** (P1) — merged into `develop` in PR #16.
  - Added session creation from the first event, including the website association and initial referrer.
  - Added activity timestamp updates while preventing older events from moving `lastActivityAt` backwards.
  - Rejects attempts to associate an existing session with a different website.
  - Added 4 unit tests; all pass. Backend build succeeds.
  - Formatted the new session service and test files.

- **M1-P1-03 — Event Collector API** (P1) — implementation complete locally on `feature/event-collector`;
  - Added `POST /api/events` with Zod validation, website existence checks, session creation or update, and event persistence through Prisma.
  - Uses a database transaction for session and event changes; rejects duplicate event IDs and session/website conflicts.
  - Added standardized HTTP responses and documented the endpoint and payload in Swagger.
  - Added the endpoint to the backend README.
  - Added 9 tests for the event service and route. The full backend suite passes: 24 tests across 5 files.
  - Lint, formatting check, and backend build pass.

- **M1-P1-04 — Tracking SDK Foundation** — implemented on `feature/tracking-sdk`.
  - Added a vanilla JavaScript tracker with script-based configuration.
  - Generates event and session UUIDs through the Web Crypto API.
  - Stores the session in `sessionStorage` and creates a new one after 30 minutes of inactivity.
  - Sends events to `POST /api/events` and handles tracking errors without interrupting the host website.
  - Added the proposed SDK script tag to the demo website; serving the script and end-to-end integration will be completed in M1-P1-07.

- **M1-P1-05 — Automatic Page View Tracking** — implemented locally on `feature/page-view-tracking`.
  - Added automatic `page_view` tracking for the initial page load and SPA route changes.
  - Normalizes paths and prevents duplicate page views for the same route.
  - Verified in the browser that the initial page and route changes generate the expected events.
  - Back/forward navigation and backend persistence have not been verified yet.
  - Verified in the browser that the initial page, SPA route changes, and back/forward navigation generate the expected events.

- **M1-P1-06 — Referrer & Privacy Filtering** (P1) — implemented on `feature/referrer-tracking`.
  - Tracks only the external referrer hostname; ignores same-host referrers and does not send the full referrer URL.
  - Sends the normalized pathname without query parameters or fragments.
  - Preserves the initial referrer for the session; later events do not overwrite it.
  - Added tests for accepting a referrer domain and preserving the initial session referrer.
  - Backend test suite passes: 26 tests across 5 files. Backend build passes.

- **M1-P1-07 — SDK Distribution & Collection Tests** (P1) — implemented locally on `feature/sdk-distribution`.
  - Added `GET /tracker.js` to serve the Tracking SDK from the backend.
  - Added a Supertest check for the SDK route and its JavaScript response.
  - Verified in the browser that the demo website loads the SDK and that `page_view` and `add_to_cart` events are accepted with HTTP 201 responses.
  - Confirmed that the existing CORS configuration allows requests from `http://localhost:5174`.
  - Documented local SDK integration in the backend README.
- All 27 backend tests pass, and lint passes. Formatting check still reports 6 unchanged files; build has not been run.
- Browser verification confirmed that `page_view` and `add_to_cart` return HTTP 201 and reuse the same session ID.
- Verified the complete Compose integration: `GET /tracker.js` returns HTTP 200; direct product access sends `page_view` and `product_view` with HTTP 201, distinct event IDs, and the same session ID; `add_to_cart` is also accepted with HTTP 201.
- The Compose backend image includes `tracking-sdk/tracker.js`, and the SDK route works from the container.

- **M1-P2-01 — Product Catalog** (P2) — implemented in PR #21.
  - Defined the `Product` type and reused the three static products in the catalog and detail pages.
  - Added a responsive catalog at `/products` and individual product pages at `/products/:id`, with a return link for unknown product IDs.
  - Verified catalog navigation, direct product routes, and unknown product IDs. The demo website build and lint checks pass.

- **M1-P2-02 — Shopping Cart** (P2) — merged into `develop` in PR #22.
  - Added a React Context cart, an add-to-bag action on product pages, and an item count in the store header.
  - Implemented quantity changes, item removal, subtotals, the cart total, and an empty-cart state at `/cart`.
  - Verified cart interactions, totals, and reset on page reload in JSDOM. The demo website build and lint checks pass.

- **M1-P2-03 — Simulated Checkout** (P2) — merged into `develop` in PR #23.
  - Added an order summary at `/checkout` and a simulated order confirmation at `/confirmation`.
  - Finalizing the order saves the summary and clears the cart in one state update, preventing duplicate submissions. Checkout collects no personal or payment details.
  - Verified checkout, repeated submission, back navigation, and direct route access in JSDOM. The demo website build and lint checks pass.

- **M1-P2-04 — Mock Tracking Integration** (P2) — merged into `develop` in PR #26.
  - Added a typed tracking wrapper that logs the five store event types locally without sending network requests.
  - Connected product views, cart additions and removals, checkout starts, and successful simulated purchases.
  - Verified event order, abandoned checkout, and duplicate submission handling in JSDOM with React StrictMode. The demo website build and lint checks pass.

- **M1-P2-06 — Demo Website Testing** (P2) — merged into `develop` in PR #29.
  - Added nine automated tests for storefront navigation, catalog, shopping bag, simulated checkout, and tracking.
  - Verified that abandoning checkout emits no purchase event, repeated submission emits only one purchase, and checkout works when the SDK is missing or throws.
  - All nine tests pass in JSDOM with a simulated SDK. The demo website build and lint checks pass.

## Integration Verification

- **M1-P2-05 — Real SDK Integration** (P2) — frontend changes merged into `develop` in PR #28 and verified through Compose.
  - Connected the store tracking wrapper to the real SDK and verified that checkout still works when tracking is unavailable.
  - Confirmed that checkout persists exactly one additional `purchase` event in PostgreSQL.

- **M1-C-01 — Event Collection Integration** (P1 and P2) — completed and verified through Compose.
  - Built and started the full Compose stack; PostgreSQL reported healthy.
  - Verified Home → Products → Product Details navigation, `page_view`, `product_view`, `add_to_cart`, and `remove_from_cart` persistence under the same session. Abandoning checkout recorded `checkout_started` without a `purchase`.
  - Completed checkout and confirmed the PostgreSQL `purchase` count increased by exactly one.
  - Sent two simultaneous events with different event IDs and the same new session ID; both returned HTTP 201 and PostgreSQL confirmed two events under one session. Retrying an event ID returned HTTP 409.
  - An invalid event payload returned HTTP 400 (`VALIDATION_ERROR`); PostgreSQL contained no event or session for its IDs.
  - Marked Milestone 1 complete; work moves to Milestone 2.

- **M2-P1-01 — Traffic Overview API** (P1) — implemented locally on `feature/traffic-overview-api`.
  - Added `GET /api/analytics/overview` with website and date filters; returns page view and session counts for the selected interval.
  - Documented the endpoint in Swagger and the backend README.
  - Added two service tests for the counts and empty results. All 55 backend tests pass; lint, build, and Prettier checks for the task files pass.
  - Verified the endpoint through Podman Compose.

- **M2-P1-02 — Page Views Over Time API** (P1) — implementat local pe `feature/pageviews-analytics`.
  - Adăugat `GET /api/analytics/pageviews`, cu filtrele comune `websiteId`, `from` și `to`.
  - Agregă page views pe zile UTC, completează zilele fără evenimente cu zero și returnează rezultatele cronologic.
  - Documentat endpointul în OpenAPI și în backend README.
  - Adăugate teste pentru agregare, intervale fără evenimente, filtre și răspunsurile rutei. Toate verificările backendului trec.

- **M2-P1-03 — Top Pages API** (P1) — implemented locally on `feature/top-pages-analytics`.
  - Added `GET /api/analytics/pages` with `websiteId`, `from`, `to`, and `limit` filters (`10` by default; accepts values from `1` to `100`).
  - Groups `page_view` events by path and sorts them by page view count in descending order.
  - Documented the endpoint in OpenAPI and the backend README.
  - Added service and route tests. All 76 backend tests pass; lint and build pass.

- **M2-P1-04 — Referrer Analytics API** (P1) — implemented locally on `feature/referrer-analytics`.
  - Added `GET /api/analytics/referrers` with the shared `websiteId`, `from`, and `to` filters.
  - Groups sessions by referrer domain, labels null domains as `Direct / Unknown`, and returns session counts with percentages.
  - Documented the endpoint in OpenAPI and the backend README.
  - Added service and route tests. All 85 backend tests pass.

- **M2-P1-05 — Traffic Overview UI** (P1) — implemented locally on `feature/traffic-dashboard`.
  - Connected the dashboard to the traffic overview and page views APIs for the selected period.
  - Added traffic statistic cards, a daily page views chart, and loading, error, and empty states.
  - Added dashboard tests for loading, displayed data, period changes, retry, and empty results. All 5 dashboard tests pass; the dashboard build passes.

- **M2-P1-06 — Top Pages & Traffic Sources UI** (P1) — implemented locally on `feature/traffic-sources-ui`.
  - Connected the Top Pages and Traffic Sources pages to the `/api/analytics/pages` and `/api/analytics/referrers` endpoints, using the shared period filters.
  - Added a popular pages table and a traffic sources distribution chart, with loading, error, and empty states.
  - Added tests for displayed data, loading and empty states, period changes, and retry behavior. All 11 dashboard tests pass.
  - The dashboard build passes.

- **M2-P1-07 — Traffic Analytics Testing** (P1) — implemented locally on `test/traffic-analytics`.
  - Added backend route and service tests for overview filters, synthetic traffic counts, top pages, and referrer analytics.
  - Added a PostgreSQL verification script that checks overview, daily page views, top pages, referrers, and an empty interval against the shared synthetic dataset.
  - Refactored the synthetic seed to use the shared dataset generator.
  - Backend suite: 94 tests passed. PostgreSQL traffic verification passed.

## Merged Changes Pending Integration Verification

- **M2-P2-01 — Navigation Paths Algorithm** (P2) — merged into `develop` in PR #30.
  - Reconstructs navigation paths from ordered page views for sessions that started in the selected interval.
  - Groups identical paths and returns the session count and last observed page for each path.
  - Added three automated tests and verified the five expected paths and the exclusive upper time bound against synthetic data in PostgreSQL. All 30 backend tests, lint, and TypeScript compilation pass.

- **M2-P2-02 — Navigation Paths API** (P2) — merged into `develop` in PR #31.
  - Added `GET /api/analytics/paths` with website and date filters and a configurable result limit. Returns paths ordered by session count.
  - Documented the endpoint in Swagger and the backend README.
  - Added 12 automated route test cases and verified the expected results against synthetic PostgreSQL data with `limit=3`. All 42 backend tests, lint, and TypeScript compilation pass.

- **M2-P2-03 — Conversion Funnel Algorithm** (P2) — merged into `develop` in PR #32.
  - Counts each session once per funnel step and requires steps to be reached in order.
  - Calculates overall conversion and drop-off rates, returning `null` when a rate cannot be calculated.
  - Added four automated tests and verified the expected 5 → 4 → 3 → 2 → 1 session counts and 20% overall conversion against synthetic PostgreSQL data. All 46 backend tests, build, and lint pass.

- **M2-P2-04 — Conversion Funnel API** (P2) — merged into `develop` in PR #33.
  - Added `GET /api/analytics/funnel` with shared website and date filters. Returns session counts, drop-off rates, and overall conversion.
  - Documented the endpoint in Swagger and the backend README.
  - Added seven automated route test cases and verified the expected 5 → 4 → 3 → 2 → 1 session counts and 20% conversion against synthetic PostgreSQL data. All 53 backend tests, build, and lint pass.

- **M2-P2-05 — Navigation Paths UI** (P2) — merged into `develop` in PR #45.
  - Connected the Navigation Paths page to `GET /api/analytics/paths` and displayed ordered page sequences, session counts, and the last observed page.
  - Reused the shared period filter and added loading, empty, and retryable error states.
  - All 13 dashboard tests, lint, and build passed. The API returned the five expected synthetic paths from PostgreSQL. Visual browser verification is pending.

- **M2-P2-06 — Conversion Funnels UI** (P2) — merged into `develop` in PR #46.
  - Connected the dashboard to `GET /api/analytics/funnel` and added a bar chart with session counts, per-stage drop-off rates, and overall conversion.
  - Reused the shared period filter and added loading, empty, and retryable error states.
  - All 15 dashboard tests, lint, and build passed. The API returned the expected 5 → 4 → 3 → 2 → 1 session counts and 20% conversion on synthetic PostgreSQL data. Visual browser verification is pending.

- **M2-P2-07 — Behavior Analytics Testing** (P2) — merged into `develop` in PR #47.
  - Added `db:verify:behavior` to check navigation paths, funnel counts, conversion and drop-off rates, and time boundaries against synthetic PostgreSQL data.
  - Added tests for purchases before checkout and for outdated responses after changing the period on both dashboard pages.
  - All 106 backend tests and 17 dashboard tests passed. The PostgreSQL verification, builds, and lint checks passed.

- **M2-C-01 — Analytics Integration** (P1 and P2) — verified manually with real demo-store activity.
  - Completed a storefront purchase flow and confirmed the expected collector events were accepted and stored under one session in PostgreSQL.
  - Compared Traffic Overview, Top Pages, Traffic Sources, Navigation Paths, and Conversion Funnels with the PostgreSQL records for the selected period; the dashboard values matched.

## Milestone 3

- **M3-P1-01 — Privacy Validation Review** (P1) — implemented locally on `feature/privacy-hardening`.
  - Strengthened path validation to reject email addresses and phone numbers, including percent-encoded values; malformed encoding is also rejected.
  - Validates referrer hostnames, rejects contact details, and normalizes hostnames to lowercase.
  - Limits JSON payloads to 8 KB; oversized payloads receive HTTP 413 without exposing their contents.
  - The SDK now sends only the allowed event types. Updated the API documentation and backend README.
  - Backend tests, lint, and build passed.

- **M3-P1-03 — Collector Security** (P1) — implemented locally on `feature/collector-security`.
  - Added an in-process limit of 120 event requests per minute per client IP and a standardized `429 RATE_LIMIT_EXCEEDED` response.
  - Kept CORS restricted to the local dashboard and demo origins, retained the 8 KB JSON limit, and added a standardized response for malformed JSON.
  - Confirmed the collector checks that `websiteId` exists; documented that this and CORS are not event authentication.
  - Updated OpenAPI and backend setup notes; added rate limit, CORS, and malformed JSON tests. Tests have not been run.
- **M3-P1-02 — Data Retention** (P1) — implemented locally on `feature/data-retention`; manual cleanup verified.
  - Added configurable retention with a 90-day default, startup plus daily cleanup, and a manual `db:cleanup` command.
  - Events expire based on server-side `receivedAt`; old sessions are deleted after their expired events are removed and no events remain.

- **M3-P1-04 — Privacy Status & Audit API** (P1) — implemented and verified locally on `feature/privacy-audit`.
  - Added `GET /api/privacy/status` for the effective retention period, allowed event types, payload limit, and path/referrer privacy rules.
  - Added `GET /api/privacy/audit` with in-memory accepted (`201`) and rejected (`4xx`) collector request counts. The counters reset on backend restart and store no payloads.
  - Documented both endpoints in OpenAPI and the backend README. Manual endpoint checks passed; all 105 backend tests passed and the TypeScript build completed without visible errors.

- **M3-P1-05 — Privacy Center & Integration UI** (P1) — implemented locally on `feature/privacy-center`.
  - Replaced the dashboard placeholders with a Privacy Center backed by the status and audit APIs, showing retention, allowed event types, active path/referrer rules, payload size, and aggregate collector counters.
  - Added an integration page with an editable website ID, generated tracker snippet, copy action, and setup instructions based on the configured API URL.
  - Added dashboard tests for privacy data, unavailable audit counters, and integration script copying. All 20 dashboard tests passed; dashboard lint and build passed. Vite reports a non-blocking bundle-size warning above 500 kB.

- **M3-P1-07 — Privacy & Security Testing** (P1) — implemented locally on `test/privacy-security`.
  - Added tests for personal data and extra fields rejected before database transactions, retention boundaries and session cleanup filters, safe error responses/logs, and POST-only rate limiting.
  - Added `db:verify:privacy-security` to verify rejected payloads leave no event or session records in PostgreSQL, valid event persistence contains only allowed fields, and sensitive values do not appear in responses or logs.
  - All 128 backend tests passed. The PostgreSQL privacy/security verification passed.

- **M3-P2-01 — SSE Backend** (P2) — merged into `develop` in PR #48.
  - Added `GET /api/analytics/live` with website-scoped `analytics_updated` notifications, 15-second heartbeats, and cleanup when clients disconnect.
  - Documented the SSE endpoint in Swagger and the backend README. All 109 backend tests, build, and lint passed.

- **M3-P2-02 — Event Collector Integration** (P2) — merged into `develop` in PR #49.
  - Publishes `analytics_updated` to subscribers of the validated website after the event transaction commits. SSE delivery failures leave the collector's successful response intact.
  - Verified with PostgreSQL and two SSE connections that a valid event was stored and produced one notification for the matching site. Duplicate and invalid events produced none.
  - All 111 backend tests, build, and lint passed.

- **M3-P2-03 — Real-Time Statistics API** (P2) — implemented in PR #50.
  - Added `GET /api/analytics/realtime` for distinct active sessions, total events, and UTC minute buckets over the last five minutes.
  - Returns up to ten recent events with their type, path, and server receipt time. The response omits session and event IDs.
  - Documented the endpoint in Swagger and the backend README. All 115 backend tests, build, and lint passed. Verified time boundaries, ordering, and grouping against PostgreSQL.

- **M3-P1-06 — Live Traffic Dashboard Integration** (P1) — merged into `develop` in PR #55; updated to use the shared SSE client.
  - Connected Traffic Overview, Top Pages, and Traffic Sources to website-scoped updates and reconnect refreshes through `useAnalyticsStream`.
  - Debounces notification bursts, queues one refresh during an in-flight request, and retains the selected period for each refresh.
  - Added dashboard tests for update batching, reconnection refreshes, and selected-period filters. All 30 dashboard tests passed and the production build succeeded; Vite reported a chunk-size warning for the 754 kB JavaScript bundle. Browser verification was completed manually by the user.
- **M3-P2-04 — Shared SSE Frontend Client** (P2) — merged into `develop` in PR #52.
  - Added the shared `useAnalyticsStream` hook with website-scoped updates, connection states, and a refresh signal after native reconnection.
  - Closes the stream on unmount or website change. Documented usage in the dashboard README.
  - All 23 dashboard tests passed, including three tests with a simulated `EventSource`. Build and lint passed.

- **M3-P2-05 — Live Activity UI** (P2) — merged into `develop` in PR #53.
  - Added the Live Activity page with active sessions, total events, a per-minute chart, recent events, and SSE connection status.
  - Refreshes statistics on SSE updates, after reconnection, and every 15 seconds to keep the five-minute window current.
  - Verified in Edge with Compose that adding a product to the bag updates Live Activity without a page reload. All 25 dashboard tests, build, and lint passed.

- **M3-P2-06 — Live Behavior Dashboard Integration** (P2) — merged into `develop` in PR #54.
  - Connected Navigation Paths and Conversion Funnels to SSE updates and reconnect refreshes.
  - Groups consecutive notifications, keeps existing results visible during refresh, and preserves the selected period.
  - Verified in Edge with Compose that a simulated order updated both pages without a reload while retaining the 24-hour filter. All 27 dashboard tests, build, and lint passed.

- **M3-P2-07 — Real-Time Testing** (P2) — merged into `develop` in PR #60.
  - Added `db:verify:realtime` to verify notification delivery to multiple SSE clients, website isolation, reconnection, rejected events, and expiration of the five-minute activity window with PostgreSQL.
  - Verified in Edge with Compose that two Live Activity tabs displayed the same new `add_to_cart` event without a page reload.
  - All 128 backend tests and 30 dashboard tests passed, along with builds and lint checks.

- **M4-P2-01 — Custom Funnels Backend** (P2) — merged into `develop` in PR #63.
  - Added website-scoped funnel configurations and ordered funnel steps, with a Prisma migration.
  - Added APIs to list, create, update, and delete configurations, plus date-filtered results using the existing ordered-event funnel algorithm. Kept the default funnel endpoint available.
  - Documented the API in OpenAPI and the backend README. Prisma Client was generated; tests and build were not run.

- **M4-P2-02 — Custom Funnel Builder** (P2) — merged into `develop` in PR #65.
  - Added a dashboard builder for creating, ordering, editing, and deleting website-scoped funnels with 2–10 event steps.
  - Connected the selected funnel to the selected website and reporting period; results refresh through the existing SSE hook. Preserved the standard funnel view.
  - `git diff --check` passed; dashboard tests and build were not run.

- **M4-P2-03 — Traffic Simulator** (P2) — merged into `develop` in PR #66.
  - Added a dashboard simulator that generates varied visitor journeys, including short visits, product browsing, cart and checkout abandonment, and simulated purchases.
  - Sends events through the existing collector to a separate `Traffic Simulator` website. Session count and event interval are configurable; users can stop a run and see its progress.
  - Prettier and `git diff --check` passed; dashboard tests and build were not run.

- **M5-P2-01 — Behavior & Realtime Final Testing** (P2) — merged into `develop` in PR #69.
  - Verified the demo store, Navigation Paths, standard and custom Conversion Funnels, SSE, and Live Activity. Applied the missing custom-funnels migration to the local database and verified the custom-funnel create, list, update, results, and delete flow; temporary test data was removed.
  - Fixed the custom-funnel loading state during retries and added regression tests. Corrected CSV formula protection so empty cells remain empty, and updated dashboard test mocks for the custom-funnel API.
  - Dashboard tests (32), demo-website tests (9), and backend tests (136) passed. Dashboard, demo-website, and backend lint/build checks passed; PostgreSQL behavior and SSE verification scripts passed. Vite reports a non-blocking large dashboard chunk warning.

- **M5-P2-02 — Technical Documentation** (P2) — merged into `develop` in PR #70.
  - Expanded `docs/technical-documentation.md` with the Navigation Paths and Conversion Funnel algorithms, custom funnel endpoints, SSE and Live Activity flow, and the demo storefront routes and event mapping.
  - Clarified analytics interval semantics, funnel conversion and drop-off rates, API validation behavior, realtime limitations, and the demo store's in-memory cart and simulated checkout.
  - Updated the documentation catalog in the root README. `git diff --check` passed; no tests were run for this documentation-only change.

- **M5-P2-03 — Behavior & Realtime UI Review** (P2) — merged into `develop` in PR #71.
  - Reviewed Navigation Paths, standard and custom Conversion Funnels, and Live Activity, including charts, period filters, responsive layouts, and live connection status.
  - Added distinct visual states for the live connection, improved narrow-screen page heading and filter sizing, and made funnel tables horizontally scrollable and keyboard-accessible.
  - All 32 dashboard tests passed; dashboard lint and build passed. Vite reports a non-blocking large dashboard chunk warning.

## Next Tasks

- **M5-P1-01 — Backend & SDK Final Testing** (P1) — implemented and verified locally on `feature/backend-sdk-final-testing`; merge pending.
  - Existing backend tests cover the Event Collector, Session Management, Traffic Analytics, Privacy Management, and serving `/tracker.js`.
  - Added SDK tests for initial and SPA page views, privacy-filtered payloads, allowed event types, session reuse and expiration, blocked storage, missing configuration, and collector network failures.
  - All 136 backend tests pass across 17 files, including the 8 new SDK tests. `npm.cmd run build` completed its Prisma Client generation and TypeScript compilation without reported errors.

- **M5-P1-02 — Technical Documentation** (P1) — documented locally on `feature/technical-documentation`; merge pending.
  - Added `docs/technical-documentation.md` covering the Tracking SDK and website integration, database models, custom API endpoints, privacy rules, and technical limitations.
  - Linked the technical documentation from the root README and backend README.
  - The user ran the application test suites in separate terminals; results were not reported here. No tests were run as part of this documentation change.

- **M5-P1-03 — Traffic & Privacy UI Review** (P1) — implemented and manually verified locally on `feature/traffic-privacy-ui-review`; merge pending.
  - Reviewed the Traffic Overview, Top Pages, Traffic Sources, Privacy Center, and Website Integration pages, including displayed statistics, period filters, responsive layouts, and loading, error, and empty states.
  - Updated the page views chart to show a data point when the selected interval contains only one daily value.
  - The user manually verified the UI and confirmed that everything works as expected.

- **M4-P2-02 — Custom Funnel Builder** (P2) — implement the dashboard UI for choosing ordered event steps, saving a funnel, and viewing its results.
- **M4-C-01 — Authentication & Authorization Decision** (P1 and P2) — decide whether independent owners are in scope; if so, design authentication, authorization, and data isolation before presenting multi-website support as secure multi-tenancy.

- **M4-C-02 — Extensions Integration** (P1 and P2) — integrate and review the optional extensions for compatibility with the MVP, privacy impact, and documentation.

- **M4-P1-03 — Statistics Export** (P1) — implemented and manually verified on `feature/statistics-export`; merge pending.
  - Added a CSV export to Traffic overview for the selected website and period, including overview totals, daily page views, traffic sources, and up to 100 top pages.
  - CSV contains aggregated statistics and filter metadata; it excludes session identifiers and raw events. Text fields are escaped for CSV and protected against spreadsheet formula interpretation.
  - Manually verified that the dashboard downloads the CSV successfully. All 30 dashboard tests pass and the production build succeeds; Vite reports a non-blocking large-chunk warning.

- **M4-P1-01 — Website Management API** (P1) — merged into `develop` in PR #59; API exercised during M4-P1-02 manual verification.
  - Added `GET /api/websites` and `POST /api/websites` with hostname validation, lowercase normalization, and generated domain-based IDs with a random suffix.
  - Registered the routes in Express and documented the endpoints in OpenAPI and the backend README. The existing Prisma `Website` model supports the API, so no database migration was needed.
  - Website listing and creation were manually verified through the dashboard during M4-P1-02.

- **M4-P1-02 — Website Management UI** (P1) — implemented locally on `feature/website-management-ui`; verification complete, merge pending.
  - Added the Website Management page with website listing, hostname registration, and refresh/error/empty states. The header selector loads registered websites and persists the selected website.
  - Connected the selected website to traffic, navigation, funnel, and live analytics requests and SSE subscriptions. Website Integration now generates the snippet for the selected website.
  - Manually verified website listing and creation, selecting a new website, zero-activity analytics without errors, and the matching `data-website-id` in the generated script. Dashboard tests (30), lint, and build passed; Vite reports a non-blocking large-chunk warning.

- **M3-C-01 — Complete MVP Integration** (P1 and P2) — verify live updates, privacy controls, sessions, and connection interruption across the full stack.
