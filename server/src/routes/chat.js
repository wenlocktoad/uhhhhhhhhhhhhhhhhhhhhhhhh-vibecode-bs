import { Router } from 'express';
import Anthropic from '@anthropic-ai/sdk';
import * as gameData from '../../../shared/gameData.js';

const router = Router();

// Support either named `TOWERS` or `default.towers` depending on shared/gameData.js export shape
const towerCatalog = gameData.TOWERS ?? gameData.default?.towers ?? {};
const validTowerTypes = new Set(Object.keys(towerCatalog));

function sanitizeGameState(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const towers = Array.isArray(raw.towers)
    ? raw.towers
        .filter(
          (t) =>
            t &&
            typeof t.type === 'string' &&
            (validTowerTypes.size === 0 || validTowerTypes.has(t.type)) &&
            typeof t.x === 'number' &&
            typeof t.y === 'number'
        )
        .map(({ type, x, y }) => ({ type, x, y }))
    : [];

  return {
    wave: typeof raw.wave === 'number' ? raw.wave : undefined,
    gold: typeof raw.gold === 'number' ? raw.gold : undefined,
    lives: typeof raw.lives === 'number' ? raw.lives : undefined,
    towers,
  };
}

function buildSystemPrompt(gameState) {
  const base = [
    'You are the AI Tactician for a browser Tower Defense game.',
    'Give concise, actionable strategy advice based on the game stats and current state.',
    `Game data: ${JSON.stringify(gameData)}`,
  ];

  if (gameState) {
    base.push(`Current player state: ${JSON.stringify(gameState)}`);
  }

  return base.join('\n\n');
}

router.post('/', async (req, res) => {
  const { messages, gameState } = req.body ?? {};

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'messages must be a non-empty array' });
  }

  const sanitizedMessages = messages
    .filter(
      (m) =>
        m &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.content === 'string' &&
        m.content.trim().length > 0
    )
    .map(({ role, content }) => ({ role, content: content.trim() }));

  if (sanitizedMessages.length === 0) {
    return res.status(400).json({ error: 'messages must contain valid role and content' });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(503).json({ error: 'ANTHROPIC_API_KEY is not configured' });
  }

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const cleanState = sanitizeGameState(gameState);

  const response = await client.messages.create({
    model: process.env.CLAUDE_MODEL || 'claude-sonnet-4-20250514',
    max_tokens: 400,
    system: buildSystemPrompt(cleanState),
    messages: sanitizedMessages,
  });

  const reply = response.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('\n');

  return res.json({ reply });
});

export default router;