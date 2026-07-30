# NEXUS — Technical Architecture

This document describes the verified architecture of the codebase as implemented. Nothing here is aspirational — every component listed exists in the source.

## System Overview

NEXUS is a full-stack TypeScript application: a React SPA served by (in production) or alongside (in development) an Express API, backed by MongoDB, with real-time messaging over Socket.io and an OpenAI-powered support agent.

```mermaid
graph TB
    subgraph Client["Browser — React 19 SPA (Vite)"]
        UI[Client Portal / Admin Command Center]
        RQ[TanStack Query]
        SIOC[Socket.io client]
    end

    subgraph Server["Express (Node.js, TypeScript)"]
        MW[JWT Auth Middleware]
        R1[/api/auth/]
        R2[/api/roadmap, /api/chat, /api/client .../]
        R3[/api/admin/* — admin-only/]
        R4[/api/ai — NEXUS agent/]
        SIO[Socket.io server]
    end

    subgraph Data["Data & Services"]
        M[(MongoDB — Mongoose)]
        OAI[OpenAI API — gpt-4o-mini]
        RES[Resend — email]
        S3[(AWS S3 — file storage)]
    end

    UI --> RQ --> MW
    SIOC <--> SIO
    MW --> R1 & R2 & R3 & R4
    R1 & R2 & R3 --> M
    R4 --> M
    R4 --> OAI
    R1 --> RES
    R2 --> S3
    SIO --> M
```

## Frontend

- **React 19 + TypeScript** built with **Vite**; React Router (`HashRouter`) for client-side routing.
- Two applications in one codebase: the **client portal** (`client/src/app/client`) and the **admin command center** (`client/src/app/admin`), plus public pages (landing, login, signup) in `client/src/pages`.
- **TanStack Query** for server state; **Tailwind CSS 4** + Radix UI primitives; **Framer Motion** for scroll-triggered animation; custom SVG gauges and charts.

## Backend

- **Express.js** (ES modules, run with `tsx` in dev, bundled to `dist/index.cjs` for production).
- Domain-scoped route modules in `server/routes/`: `auth`, `projects`, `roadmap`, `chat`, `payments`, `services`, `admin`, `client`, `ai`.
- Central error handler and request validation middleware (`express-validator`) in `server/middleware/`.

## Database — MongoDB / Mongoose (active)

MongoDB is the active database, accessed through Mongoose models in `server/models/`:

`User`, `Project`, `DailyUpdate`, `Payment`, `Message`, `Request`, `SetupItem`

Development convenience: when `MONGODB_URI` is not set, the server boots an **in-memory MongoDB instance** (`mongodb-memory-server`) and seeds demo users automatically — the app runs with zero external services.

> Drizzle ORM / PostgreSQL configuration exists in `shared/` but is **not** the active data layer.

## Authentication & Roles

```mermaid
sequenceDiagram
    participant U as User
    participant API as Express /api/auth
    participant DB as MongoDB
    participant MW as JWT Middleware

    U->>API: POST /login (email, password)
    API->>DB: verify user + password
    DB-->>API: user (id, role, status)
    API-->>U: signed JWT { id, role }
    U->>MW: request + Bearer token
    MW->>MW: verify signature, extract { id, role }
    alt role = admin
        MW-->>U: access to /api/admin/* and all routes
    else role = client
        MW-->>U: access to own project data only
    end
```

- **JWT** (`jsonwebtoken`) signed with `JWT_SECRET`; tokens carry `{ id, role }`.
- Two roles: **`client`** and **`admin`**. Admin-only routes are guarded by an explicit role check in `server/middleware/auth.ts`.
- New signups carry a `status` field; demo accounts are seeded pre-approved.

## Project & Asset Workflow

```mermaid
flowchart LR
    A[Client signs up] --> B[Onboarding setup checklist<br/>SetupItem]
    B --> C[Admin creates / manages project<br/>Project]
    C --> D[14-day sprint roadmap<br/>DailyUpdate per day]
    D --> E[Milestone payments<br/>Payment]
    C --> F[File uploads<br/>S3 presigned URLs]
    C --> G[Live chat<br/>Message via Socket.io]
    C --> H[Service / white-label requests<br/>Request]
    H --> I[Admin approves & tracks]
```

- **Roadmap system** — each project runs a 14-day sprint; daily updates (`DailyUpdate`) drive the client-facing roadmap and progress.
- **Payments tracking** — invoices/payments are tracked per milestone in the `Payment` model. There is **no payment gateway** (no Stripe); this is tracking, not processing.
- **Asset storage** — files are uploaded to **AWS S3** using presigned URLs generated server-side.
- **Requests** — clients submit additional-service and white-label requests; admins review and manage them.

## Real-time Chat

Socket.io (`server/config/socket.ts`) powers live client ↔ team messaging; messages persist to MongoDB via the `Message` model.

## AI Agent — NEXUS

```mermaid
sequenceDiagram
    participant C as Client (portal)
    participant AI as /api/ai (Express)
    participant DB as MongoDB
    participant O as OpenAI (gpt-4o-mini)

    C->>AI: question + JWT
    AI->>DB: load project, progress, payments, setup items
    DB-->>AI: live project state
    AI->>AI: build grounded system prompt
    AI->>O: chat completion
    O-->>AI: answer
    AI-->>C: project-specific response
```

The agent is grounded: the system prompt is assembled server-side from the authenticated client's actual project data, so answers reflect real progress, payments, and onboarding state rather than generic text.

## Email

Transactional notifications are sent through **Resend** (`server/services/resend.ts`), with `RESEND_FROM_EMAIL` / `ADMIN_EMAIL` configuring sender and system recipient.

## Deployment

- `npm run build` runs a custom build script: Vite builds the SPA, esbuild bundles the server to `dist/index.cjs`.
- `npm run start` serves the production bundle. The live demo is deployed on Replit.

## Demo Limitations

- Demo users (`admin@nexus.ai`, `demo@nexus.ai`) are seeded automatically with **fake demo data only** — there is no production or customer data in this repository or demo.
- Without `MONGODB_URI`, data lives in an in-memory database and resets on restart.
- Payments are tracked, not processed — no money moves.
- Email and S3 features require their respective API keys; the app degrades gracefully without them.
