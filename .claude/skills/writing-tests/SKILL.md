---
name: writing-tests
description: Use when adding or changing code in client/src/game, server/src, or UI flows, to write the matching Vitest, Supertest or Playwright tests.
---

# Writing tests

| Code | Tool | Location |
|---|---|---|
| client/src/game/* (pure logic) | Vitest | client/tests/unit/<module>.test.js |
| Express routes | Vitest + Supertest | server/tests/<route>.test.js |
| User flows (menu, play, login, chat) | Playwright | client/tests/e2e/<flow>.spec.js |

## Rules
- Game logic: call functions with explicit inputs (state, dt, seed) and assert the returned state. No canvas, no timers.
- API: import `createApp()` from server/src/app.js and use `request(app)`. Never call `listen`.
- Database tests use `mongodb-memory-server` (add it as a devDependency of server the first time it is needed), never the real database.
- Chatbot tests mock `@anthropic-ai/sdk` with `vi.mock`. Tests never call the real API.
- Playwright: select elements by role or label (`getByRole`, `getByLabel`), not CSS classes.
- Cover the happy path plus at least one failure case (invalid input, not enough gold, unauthorized).
- Run `npm test` (and `npm run test:e2e` for UI changes) before committing.
