import { Router } from 'express'
import Anthropic from '@anthropic-ai/sdk'
import { buildSystemPrompt, formatGameState } from '../chat/prompt.js'

const MAX_TURNS = 20
const MAX_CHARS = 1000
const SYSTEM = buildSystemPrompt()

function validate(messages) {
  if (!Array.isArray(messages) || messages.length === 0) return 'messages must be a non-empty array'
  if (messages.length > MAX_TURNS) return `at most ${MAX_TURNS} messages`
  for (const m of messages) {
    if (!m || !['user', 'assistant'].includes(m.role)) return 'role must be user or assistant'
    if (typeof m.content !== 'string' || !m.content.trim()) return 'content must be a non-empty string'
    if (m.content.length > MAX_CHARS) return `content must be at most ${MAX_CHARS} characters`
  }
  if (messages[0].role !== 'user' || messages.at(-1).role !== 'user') return 'first and last message must be from the user'
  return null
}

function toApiMessages(messages, gameState) {
  const state = formatGameState(gameState)
  return messages.map((m, i) => {
    if (i !== messages.length - 1 || !state) return { role: m.role, content: m.content }
    return { role: 'user', content: [{ type: 'text', text: state }, { type: 'text', text: m.content }] }
  })
}

function errorResponse(error) {
  if (error instanceof Anthropic.RateLimitError) return [429, 'The Tactician is busy, try again in a moment']
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.CredentialsError) return [503, 'The Tactician is not configured']
  if (error instanceof Anthropic.APIConnectionError) return [502, 'Could not reach the Tactician']
  if (error instanceof Anthropic.APIError) return [502, 'The Tactician had a problem answering']
  return [500, 'Unexpected error']
}

export function createChatRouter({ getClient = () => new Anthropic() } = {}) {
  const router = Router()
  let client

  router.post('/', async (req, res) => {
    const { messages, gameState } = req.body ?? {}
    const invalid = validate(messages)
    if (invalid) return res.status(400).json({ error: invalid })

    try {
      client ??= getClient()
      const response = await client.beta.messages.create({
        model: process.env.CLAUDE_MODEL || 'claude-opus-5-5',
        max_tokens: 16000,
        output_config: { effort: 'low' },
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        cache_control: { type: 'ephemeral' },
        system: SYSTEM,
        messages: toApiMessages(messages, gameState)
      })

      if (response.stop_reason === 'refusal') {
        return res.json({ reply: "I can't help with that one. Ask me about towers, waves or strategy!" })
      }
      const reply = response.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim()
      res.json({ reply })
    } catch (error) {
      const [status, message] = errorResponse(error)
      if (status >= 500) console.error('chat error:', error)
      res.status(status).json({ error: message })
    }
  })

  return router
}
