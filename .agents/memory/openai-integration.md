---
name: OpenAI AI Integrations setup
description: How to set up and verify the Replit OpenAI AI Integrations blueprint in this project
---

When `searchIntegrations("OpenAI")` returns `blueprint:javascript_openai_ai_integrations` with `askForBlueprintConfirmation: true`:
- `addIntegration` returns `requiresConfirmation: true` — do NOT use it to install
- Must call `proposeIntegration("blueprint:javascript_openai_ai_integrations")` which exits the loop
- After user confirms, call `addIntegration` again — it may still need `proposeIntegration` a second time
- Verify with: `node -e "console.log(!!process.env.AI_INTEGRATIONS_OPENAI_API_KEY, !!process.env.AI_INTEGRATIONS_OPENAI_BASE_URL)"`

**Why:** Blueprint confirmation flow is a two-step platform gate. proposeIntegration always exits the agent loop.

**How to apply:** Whenever adding the OpenAI integration to a new project, expect 2+ loop exits before env vars are populated. Always verify env vars before declaring AI working.

The server/services/openai.ts already reads `AI_INTEGRATIONS_OPENAI_API_KEY` + `AI_INTEGRATIONS_OPENAI_BASE_URL`. No code changes needed after integration is confirmed — just restart the server.
