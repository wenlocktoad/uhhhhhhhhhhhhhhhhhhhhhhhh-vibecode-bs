# Tower Defense

An original browser tower defense game built with Vue 3, Express and MongoDB, with an AI Tactician (Gemini) chatbot for strategy tips.

## Setup
```
npm install
cp .env.example .env   # fill in GEMINI_API_KEY and JWT_SECRET
npm run dev            # client http://localhost:5173, API http://localhost:3000
```
MongoDB must be running locally (or set `MONGODB_URI` to an Atlas cluster).

## Tests
```
npm test           # unit + API
npm run test:e2e   # Playwright (first run: npx playwright install chromium)
```

See CLAUDE.md for the development method and the feature split.
