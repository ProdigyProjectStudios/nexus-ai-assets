<div align="center">

**CLIENT DELIVERY · AGENCY OPERATIONS · AI SUPPORT**

# NEXUS AI Assets

### A shared view of the work from kickoff to delivery.

[Explore the demo](https://nexus-ai.digitalprodigy.dev) · [Architecture](docs/architecture.md) · [API overview](docs/API_OVERVIEW.md)

</div>

| **CLIENT PORTAL** | **AGENCY COMMAND** | **CONTEXTUAL SUPPORT** |
| :--- | :--- | :--- |
| Roadmaps, project updates, payments and files. | A workspace for delivery and client administration. | A support agent receives project context from the server. |

![NEXUS client project dashboard](docs/screenshots/project-dashboard.png)

---

# NEXUS AI Assets

A SaaS client-operations platform for digital agencies and AI-powered service businesses — client portal, project delivery, asset management, and an AI support agent in one system.

## Overview

Agencies often deliver great work behind an opaque process: clients email for status updates, invoices live in another tool, and nobody knows what happens on day 6 of a sprint. NEXUS solves this by giving every client a branded, real-time portal covering the full delivery lifecycle — while giving the agency a single command center to run every engagement.

**Who it serves:** studios, agencies, and AI service businesses that want to deliver a high-end, transparent client experience — and optionally white-label the platform under their own brand.

**The business problem:** client delivery is fragmented across email, invoicing tools, chat apps, and file shares. NEXUS consolidates it: a 14-day sprint roadmap with daily updates, milestone-based payment tracking, live chat with the delivery team, S3-backed asset delivery, an AI support agent grounded in real project data, and an admin command center for managing every active client.

**What the codebase demonstrates:** a full-stack TypeScript SaaS — role-based JWT auth, real-time messaging over Socket.io, a grounded LLM integration, a dual-application frontend (client portal + admin) in one codebase, and a zero-setup development environment with automatic in-memory database seeding. See [docs/architecture.md](docs/architecture.md) for the full architecture with diagrams.

## Live Demo

**https://nexus-ai.digitalprodigy.dev**

Demo accounts are seeded automatically — use the demo login buttons on the login page to explore the client and admin experiences.

## Key Features

- **Client dashboard** — bento-style overview of sprint progress, activity, team, upcoming milestones, and files
- **14-day sprint roadmap** — day-by-day cards with daily updates and progress tracking
- **NEXUS AI agent** — an OpenAI-powered assistant that answers client questions using live project data (progress, payments, setup items)
- **Live chat** — real-time messaging between clients and the delivery team via Socket.io
- **Milestone payments** — invoice and payment tracking tied to project milestones
- **Guided onboarding** — setup checklist that walks new clients through kickoff
- **Service requests & white-labeling** — clients can request additional services or a fully white-labeled portal
- **Admin command center** — KPI cards, portfolio performance chart, utilization gauges, pipeline health, and per-project management
- **Email notifications** — transactional emails via Resend
- **File uploads** — S3-backed storage with presigned URLs

## Technical Architecture

| Layer | Implementation |
|---|---|
| **Frontend** | React 19 + TypeScript, Vite, React Router, TanStack Query for server state, Tailwind CSS 4 + Radix UI primitives, Framer Motion animations |
| **Backend** | Express.js (ES modules, TypeScript via tsx), modular route files per domain (`auth`, `projects`, `payments`, `ai`, …) |
| **Database** | MongoDB with Mongoose models (`User`, `Project`, `DailyUpdate`, `Payment`, `Message`, `Request`, `SetupItem`); falls back to an in-memory MongoDB server in development when no `MONGODB_URI` is set. Drizzle ORM/PostgreSQL config also present in `shared/` |
| **Authentication** | JWT-based auth with signed tokens verified by Express middleware; role-based access for client vs. admin |
| **AI** | OpenAI (`gpt-4o-mini`) support agent; system prompts are built server-side from live project data so answers stay grounded |
| **Real-time** | Socket.io for chat and live updates |
| **Integrations** | Resend (email), AWS S3 (file storage) |
| **Deployment** | Replit deployment; production build bundles the server to `dist/index.cjs` via a custom build script |

Full architecture documentation with Mermaid diagrams (system overview, auth & role flow, project/asset workflow, AI request flow): **[docs/architecture.md](docs/architecture.md)**

## Tech Stack

React 19 · TypeScript · Vite · Tailwind CSS 4 · Radix UI · Framer Motion · TanStack Query · Express.js · MongoDB / Mongoose · Socket.io · OpenAI API · JWT · Zod · Resend · AWS S3

## How It Works

1. A client signs up (or uses the demo login) and lands on the guided **onboarding checklist**.
2. Once kicked off, the **dashboard** shows their 14-day sprint: daily updates, progress, team, and files.
3. The client tracks **milestone payments**, chats live with the team, and asks the **NEXUS AI agent** anything about their project.
4. Admins run everything from the **command center** — approving requests, posting daily updates, managing payments, and monitoring all active clients.

## Screenshots

![NEXUS landing page](docs/screenshots/landing.png)
*Landing page — public marketing site.*

![Admin Command Center](docs/screenshots/admin-command-center.png)
*Admin Command Center — KPIs, portfolio performance, insights, and initiative spotlight.*

![Client project dashboard](docs/screenshots/project-dashboard.png)
*Client project dashboard — sprint progress, velocity, budget, and live activity.*

![14-day sprint roadmap](docs/screenshots/roadmap.png)
*14-day sprint roadmap — day-by-day delivery with client feedback.*

## Local Development

```bash
# Clone the repository
git clone https://github.com/ProdigyProjectStudios/nexus-ai-assets.git
cd nexus-ai-assets

# Install dependencies
npm install

# Copy environment template and fill in values
cp .env.example .env

# Start the app (Express server + Vite, port 5000)
npm run dev
```

Other scripts:

```bash
npm run check      # TypeScript type checking
npm run build      # Production build (client + bundled server)
npm run start      # Run the production build
```

No local MongoDB is required for development — the server spins up an in-memory MongoDB instance and seeds demo data automatically when `MONGODB_URI` is not set.

## Environment Variables

| Variable | Purpose |
|---|---|
| `PORT` | Server port (defaults to 5000) |
| `MONGODB_URI` | MongoDB connection string (optional in dev — in-memory fallback) |
| `JWT_SECRET` | Secret for signing auth tokens |
| `OPENAI_API_KEY` | OpenAI API key for the NEXUS AI agent |
| `RESEND_API_KEY` | Resend API key for email notifications |
| `RESEND_FROM_EMAIL` | Sender address for outgoing email |
| `ADMIN_EMAIL` | Recipient for system notifications |
| `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` / `AWS_REGION` / `AWS_BUCKET_NAME` | S3 file storage |

## Project Structure

```
client/src/
  app/          # Client & admin dashboard applications
  pages/        # Landing, login, signup
  components/   # Shared UI components
  hooks/        # Custom React hooks
  lib/          # Utilities and API client
server/
  routes/       # Domain route modules (auth, projects, payments, ai, ...)
  models/       # Mongoose models
  services/     # OpenAI, Resend, S3 service layers
  middleware/   # Auth & validation middleware
  config/       # Database & Socket.io setup
shared/         # Shared types and schema
```

## Technical Highlights

- **Grounded AI responses** — the AI agent's system prompt is assembled server-side from the authenticated client's actual project state (progress, payments, setup items loaded from MongoDB per request), so answers reflect real data rather than generic text.
- **Zero-setup development** — when `MONGODB_URI` is absent, the server boots `mongodb-memory-server` and seeds demo users automatically; the entire stack runs with `npm run dev` and no external services.
- **Role-aware architecture** — one codebase, two applications: JWT tokens carry `{ id, role }`, Express middleware enforces admin-only routes, and the SPA renders the client portal or admin command center accordingly.
- **Real-time delivery experience** — Socket.io powers live client ↔ team chat, with messages persisted to MongoDB.
- **Presigned S3 uploads** — file assets go directly to S3 via server-generated presigned URLs, keeping credentials off the client.
- **Domain-modular backend** — nine domain-scoped Express route modules behind shared auth/validation/error-handling middleware, with `express-validator` guarding auth inputs.
- **Design-forward UI** — bento-grid dashboards, scroll-triggered Framer Motion animations, and custom SVG gauges/charts built without a heavyweight charting dependency.
- **Single-artifact production build** — a custom build script compiles the Vite SPA and bundles the whole server into one `dist/index.cjs` with esbuild.

## Author

**Aaron Archer**
AI-Native Full-Stack & Systems Engineer
Portfolio: [https://digitalprodigy.dev](https://digitalprodigy.dev)

## Licence

Proprietary source code. Publicly available for portfolio evaluation and technical review only. Copying, redistribution, commercial use, and derivative works are prohibited without written permission. See [LICENSE](LICENSE).
