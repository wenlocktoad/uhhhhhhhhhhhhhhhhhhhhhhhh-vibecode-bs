# Tower Defense

An original browser tower defense game built with Vue 3, Express and MongoDB, with an AI Tactician chatbot for strategy tips.

## Setup
```
npm install
cp .env.example .env   # fill in ANTHROPIC_API_KEY and JWT_SECRET
npm run dev            # client http://localhost:5173, API http://localhost:3000
```
MongoDB must be running locally (or set `MONGODB_URI` to an Atlas cluster).

## Tests
```
npm test           # unit + API
npm run test:e2e   # Playwright (first run: npx playwright install chromium)
```

## Art
Sprites are in `client/public/sprites`. See [docs/design/sprites.md](docs/design/sprites.md) for how to load and draw them, and open `docs/design/asset-sheet.html` to see them all.

See CLAUDE.md for the development method and the feature split.
