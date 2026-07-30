---
name: Demo-resilient client dashboard
description: How the NEXUS client dashboard handles missing/invalid tokens gracefully
---

All client pages (Roadmap, Payments, Setup, Services, WhiteLabel) load from `client/src/lib/demoData.ts` — no API or auth dependency. Form submissions use local state + setTimeout simulation.

The AI Agent page (`AIAgent.tsx`) DOES call the backend (`POST /api/ai/support` with verifyToken). This is intentional — real AI needs the endpoint. Demo login (admin@nexus.ai/admin123 or demo@nexus.ai/demo123) provides a valid JWT token from the in-memory seed, so AI works post-login.

`server/routes/ai.ts` falls back to DEMO_CONTEXT (Helix Commerce Platform numbers) when no valid MongoDB ObjectId projectId is provided, preserving the access check for real projects.

**Why:** In-memory MongoDB resets on restart — no real projects/tokens persist. Self-contained pages + demo fallbacks let the showcase work reliably without a real DB.
