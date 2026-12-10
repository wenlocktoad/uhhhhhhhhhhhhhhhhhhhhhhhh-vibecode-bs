# Tower Defense (MEVN)

An original browser tower defense game. Players place towers on a grid to stop waves of enemies walking a path. Accounts save progress and high scores. An AI "Tactician" chatbot gives strategy advice based on the player's live game state.

## Stack
- client/: Vue 3 + Vite. The game renders on a `<canvas>`; menus, HUD and the chat panel are Vue components.
- server/: Express + Mongoose (MongoDB). JWT auth. Proxies the chatbot to the Gemini API (`@google/genai`, model from `GEMINI_MODEL`, retried once on `GEMINI_FALLBACK_MODEL` when overloaded).
- shared/gameData.js: tower, enemy and starting stats. The single source of truth for the game engine and the chatbot prompt.
- JavaScript (ES modules), no TypeScript.

## Layout
- client/src/game/: pure game logic (state, waves, targeting, economy). No DOM, no Vue, so Vitest can test it directly.
- client/src/components/, client/src/views/: UI. The canvas renderer only reads game state and never changes it.
- client/src/styles/tokens.css: design tokens exported from the Stitch design system. Use `var(--token)`, never hardcoded colors or fonts.
- server/src/app.js builds the Express app (no `listen`) so Supertest can import it. Routes go in server/src/routes/, models in server/src/models/.
- docs/design/: Stitch exports and the design system notes.

## Commands
- `npm run dev`: API on :3000 and client on :5173 (copy .env.example to .env first)
- `npm test`: Vitest unit tests (client) and Supertest API tests (server)
- `npm run test:e2e`: Playwright UI flows
- `npm run build`: production build of the client

## Feature split
| Member | Branch | Scope |
|---|---|---|
| 1 | feature/auth | register/login (JWT), profile, saved progress and high score API |
| 2 | feature/core | game engine in client/src/game, canvas renderer, levels and waves |
| 3 | feature/chatbot | `POST /api/chat`, Tactician prompt built from shared/gameData.js plus the current game state, chat panel UI |
| 4 | feature/design-tests | Stitch design system to tokens.css, menu/HUD screens, Playwright flows, CI |

## Chat API contract
`POST /api/chat` with `{ messages: [{ role: 'user'|'assistant', content }], gameState?: { wave, gold, lives, towers: [{ type, x, y }] } }` returns `{ reply }` or `{ error }`. The game view passes its live state to `<ChatPanel :game-state="..." />`. Unknown fields and tower types are dropped on the server.

## Development method
1. Each feature lives on its own branch in its own git worktree (Orca). Never commit to main directly.
2. Before coding, read the relevant skill in .claude/skills/.
3. Write or update tests alongside the code. A PR without tests for the new behaviour is not ready.
4. `npm test` must pass locally before pushing. CI runs the same checks on every PR.
5. Open a PR into main and get at least one teammate's review before merging.
6. Changes to shared/gameData.js or the API shape affect other members: mention them in the PR description.

## Rules
- Keep code minimal and simple. No verbose comments; only comment the non-obvious "why".
- Game logic stays pure and deterministic (pass time deltas and random seeds in) so it is testable.
- Never commit secrets. Keys go in .env (gitignored); add new variables to .env.example.
- The Gemini API key is used only on the server. The client never calls the AI provider directly.
- Validate request bodies on the server and return `{ error: string }` with a proper status code on failure.
- Commit messages: short imperative summary, e.g. `Add frost tower slow effect`.
