import { Router } from 'express'
import { GoogleGenAI, ApiError } from '@google/genai'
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

function toContents(messages, gameState) {
  const state = formatGameState(gameState)
  return messages.map((m, i) => {
    const parts = [{ text: m.content }]
    if (i === messages.length - 1 && state) parts.unshift({ text: state })
    return { role: m.role === 'assistant' ? 'model' : 'user', parts }
  })
}

function errorResponse(error) {
  if (!(error instanceof ApiError)) return [502, 'Could not reach the Tactician']
  if (error.status === 429) return [429, 'The Tactician is busy, try again in a moment']
  if (error.status === 401 || error.status === 403) return [503, 'The Tactician is not configured']
  return [502, 'The Tactician had a problem answering']
}

const RETRY_ON = [429, 503]

async function generate(client, request) {
  const models = [process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite', process.env.GEMINI_FALLBACK_MODEL || 'gemini-3.5-flash']
  for (const [i, model] of models.entries()) {
    try {
      return await client.models.generateContent({ ...request, model })
    } catch (error) {
      const canRetry = i < models.length - 1 && error instanceof ApiError && RETRY_ON.includes(error.status)
      if (!canRetry) throw error
      console.warn(`${model} returned ${error.status}, retrying with ${models[i + 1]}`)
    }
  }
}

function defaultClient() {
  const apiKey = process.env.GEMINI_API_KEY
  return apiKey ? new GoogleGenAI({ apiKey }) : null
}

export function createChatRouter({ getClient = defaultClient } = {}) {
  const router = Router()
  let client

  router.post('/', async (req, res) => {
    const { messages, gameState } = req.body ?? {}
    const invalid = validate(messages)
    if (invalid) return res.status(400).json({ error: invalid })

    client ??= getClient()
    if (!client) return res.status(503).json({ error: 'The Tactician is not configured' })

    try {
      const response = await generate(client, {
        contents: toContents(messages, gameState),
        config: { systemInstruction: SYSTEM }
      })
      const reply = response.text?.trim()
      res.json({ reply: reply || "I can't help with that one. Ask me about towers, waves or strategy!" })
    } catch (error) {
      const [status, message] = errorResponse(error)
      console.error('chat error:', error)
      res.status(status).json({ error: message })
    }
  })

  return router
}
