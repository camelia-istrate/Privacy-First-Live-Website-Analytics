# Privacy-First Live Website Analytics

A lightweight, privacy-first, real-time website analytics platform developed as part of the **Dava.X Academy** programme.

## 1. Project Overview

### Problem Statement

Small businesses need to understand how visitors interact with their websites in order to improve user experience and conversion rates. However, traditional analytics platforms can be overly complex, difficult to configure, and may collect more visitor data than necessary.

### Proposed Solution

Privacy-First Live Website Analytics provides a simplified approach to website analytics, focusing on usability, data privacy, and real-time monitoring.

The platform aims to help website owners understand what visitors do without needing to know who they are.

## 2. Main Features

The planned features include:

- Page view tracking
- Temporary session tracking
- Traffic source and referrer analysis
- Top pages analytics
- Navigation path analysis
- Conversion funnels
- Conversion and drop-off rates
- Real-time analytics dashboard
- Privacy-first event collection
- Configurable data retention
- Reusable JavaScript Tracking SDK

## 3. How It Works

1. A visitor interacts with a monitored website.
2. The Tracking SDK captures relevant events.
3. Events are sent to the backend through a REST API.
4. The backend validates, sanitizes, and stores the events.
5. The Analytics Engine processes the collected data.
6. The dashboard displays the resulting statistics.
7. Server-Sent Events notify the dashboard when new data becomes available.

## 4. Demo Website

A fictional e-commerce website will be developed to demonstrate and test the analytics platform.

The demo website will include:

- Home page
- Product catalog
- Product details
- Shopping cart
- Simulated checkout
- Order confirmation

As visitors interact with the demo website, the analytics dashboard will automatically update.

The demo website will not process real payments or collect personal customer information.

## 5. Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Routing | React Router |
| Data Visualization | Recharts |
| Backend | Node.js, Express.js, TypeScript |
| Database | PostgreSQL |
| ORM | Prisma |
| Data Validation | Zod |
| API Documentation | Swagger / OpenAPI |
| Tracking SDK | Vanilla JavaScript |
| Real-Time Communication | Server-Sent Events (SSE) |
| Testing | Vitest, Supertest, React Testing Library, Playwright |
| Infrastructure | Podman Desktop, Compose |
| Version Control | Git, GitHub |
| Project Management | GitHub Issues, Milestones, Projects |

## 6. Architecture

The project follows a Modular Monolith architecture and consists of five main components:

- **Demo Website** - generates realistic visitor interactions.
- **Tracking SDK** - captures and sends website events.
- **Backend** - collects, validates, stores, and processes events.
- **Database** - stores websites, temporary sessions, and events.
- **Analytics Dashboard** - displays historical and real-time statistics.

## 7. Privacy-First Approach

The platform is designed around data minimization.

It will not intentionally collect or store:

- Names or contact information
- IP addresses in analytics storage or application logs
- Form contents
- Payment information
- Browser fingerprints
- Persistent visitor identifiers
- Sensitive URL parameters

Temporary, randomly generated session identifiers will be used to reconstruct navigation paths without persistent visitor tracking.

These identifiers may constitute pseudonymous data. The project does not claim to guarantee complete anonymization or automatic legal compliance.

## 8. Planned Repository Structure

```text
privacy-first-analytics/
├── backend/
├── dashboard/
├── demo-website/
├── tracking-sdk/
├── contracts/
├── docs/
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

## 9. Project Roadmap

| Milestone | Description |
|---|---|
| M0 | Foundation & Architecture |
| M1 | Event Collection & Demo Website |
| M2 | Traffic & Behavior Analytics |
| M3 | Privacy & Real-Time Analytics |
| M4 | Website Management & Extensions (Optional) |
| M5 | Testing & Final Delivery |

## 10. Team & Responsibilities

The project is developed by a two-person team following a Vertical Slice Development approach.

Both team members contribute to frontend development, backend development, testing, and documentation.

### Person 1 - Data Collection, Traffic & Privacy

- Tracking SDK
- Event Collector API
- Session Management
- Traffic Analytics
- Referrer Analytics
- Privacy Management
- Data Retention

### Person 2 - Behavior & Real-Time Analytics

- Demo Website
- Tracking SDK Integration
- Navigation Paths
- Conversion Funnels
- Real-Time Communication
- Live Activity Dashboard

Shared responsibilities include architecture, database design, API contracts, integration, code review, and final delivery.

## 11. Development Workflow

The repository uses two permanent branches:

- `main` - stable project version.
- `develop` - development and integration branch.

Individual functionalities are implemented in temporary feature branches and integrated through Pull Requests after code review.

Tasks and milestones are managed using GitHub Issues and GitHub Projects.

## 12. Getting Started

### Prerequisites

- Git
- Node.js 24.15 or later in the 24.x LTS series, with npm, for development outside containers
- [Podman Desktop on Windows](https://podman-desktop.io/docs/installation/windows-install), with Podman CLI and a running Podman machine (WSL 2 by default)
- A [Compose provider configured in Podman Desktop](https://podman-desktop.io/docs/compose/setting-up-compose) under **Settings → Resources → Compose**

### Installation & Configuration

In PowerShell, check that Podman and Compose are available, then start PostgreSQL from the repository root:

```powershell
podman info
podman compose version
podman compose up -d postgres
podman compose ps
```

Once PostgreSQL is healthy, open a separate terminal for each application and follow its setup instructions:

1. [Backend](backend/README.md) — install dependencies, configure the local environment, apply migrations, seed the database, and start the API.
2. [Analytics Dashboard](dashboard/README.md) — open `http://localhost:5173` after startup and look for **API connected** in the header.
3. [Demo Website](demo-website/README.md) — start the storefront and open it at `http://localhost:5174`.

The Compose file starts PostgreSQL. Each application README also includes commands for building and running its development image with Podman. PostgreSQL is supplied by its container, and Swagger UI is bundled with the backend.

### Local Services

| Service | URL |
|---|---|
| Analytics Dashboard | http://localhost:5173 |
| Demo Website | http://localhost:5174 |
| Backend API | http://localhost:3000 |
| Swagger Documentation | http://localhost:3000/api/docs |
| PostgreSQL | localhost:5432 |

## 13. Project Documentation

The following documentation will be maintained throughout development:

| Document | Description |
|---|---|
| `docs/PROJECT_MASTER_PLAN.md` | Detailed project plan, technical contracts, tasks, and responsibilities |
| `docs/PROJECT_STATUS.md` | Current implementation status and development progress |
| `docs/architecture.md` | Technical architecture documentation |
| `docs/decisions.md` | Technical decisions and their rationale |
| `contracts/events.md` | Event collection contract |
| `contracts/openapi.yaml` | REST API specification |

## 14. Project Status

**Under Development**

See [Project Status](PROJECT_STATUS.md) for the current milestone and completed tasks.

## 15. Authors

Developed as part of the Dava.X Academy programme by a two-person development team.
