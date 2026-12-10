import { describe, it, expect, vi } from 'vitest'
import request from 'supertest'
import Anthropic from '@anthropic-ai/sdk'
import { createApp } from '../src/app.js'
import { formatGameState } from '../src/chat/prompt.js'

function appWith(create) {
  const client = { beta: { messages: { create } } }
  return createApp({ chat: { getClient: () => client } })
}

const reply = (text, extra = {}) => ({ stop_reason: 'end_turn', content: [{ type: 'text', text }], ...extra })
const ask = (app, body) => request(app).post('/api/chat').send(body)

describe('POST /api/chat', () => {
  it('returns the Tactician reply', async () => {
    const create = vi.fn().mockResolvedValue(reply('Build a VinFast near the first bend.'))
    const res = await ask(appWith(create), { messages: [{ role: 'user', content: 'What should I build?' }] })

    expect(res.status).toBe(200)
    expect(res.body).toEqual({ reply: 'Build a VinFast near the first bend.' })
    const params = create.mock.calls[0][0]
    expect(params.system).toContain('VinFast')
    expect(params.messages).toEqual([{ role: 'user', content: 'What should I build?' }])
  })

  it('attaches the game state to the latest user message', async () => {
    const create = vi.fn().mockResolvedValue(reply('ok'))
    await ask(appWith(create), {
      messages: [
        { role: 'user', content: 'hi' },
        { role: 'assistant', content: 'hello' },
        { role: 'user', content: 'help' }
      ],
      gameState: { wave: 3, gold: 120, lives: 18, towers: [{ type: 'vinfast', x: 2, y: 4 }] }
    })

    const last = create.mock.calls[0][0].messages.at(-1)
    expect(last.content[0].text).toContain('"wave":3')
    expect(last.content[1].text).toBe('help')
  })

  it.each([
    [{}, 'non-empty array'],
    [{ messages: [{ role: 'system', content: 'x' }] }, 'role'],
    [{ messages: [{ role: 'user', content: 'x'.repeat(1001) }] }, 'at most'],
    [{ messages: [{ role: 'user', content: 'a' }, { role: 'assistant', content: 'b' }] }, 'last message']
  ])('rejects invalid body %#', async (body, msg) => {
    const create = vi.fn()
    const res = await ask(appWith(create), body)
    expect(res.status).toBe(400)
    expect(res.body.error).toContain(msg)
    expect(create).not.toHaveBeenCalled()
  })

  it('answers politely on a refusal', async () => {
    const create = vi.fn().mockResolvedValue({ stop_reason: 'refusal', content: [] })
    const res = await ask(appWith(create), { messages: [{ role: 'user', content: 'x' }] })
    expect(res.status).toBe(200)
    expect(res.body.reply).toMatch(/can't help/)
  })

  it('maps rate limits to 429', async () => {
    const create = vi.fn().mockRejectedValue(new Anthropic.RateLimitError(429, {}, 'slow down', new Headers()))
    const res = await ask(appWith(create), { messages: [{ role: 'user', content: 'x' }] })
    expect(res.status).toBe(429)
    expect(res.body.error).toMatch(/busy/)
  })

  it('maps a bad API key to 503', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const create = vi.fn().mockRejectedValue(new Anthropic.AuthenticationError(401, {}, 'bad key', new Headers()))
    const res = await ask(appWith(create), { messages: [{ role: 'user', content: 'x' }] })
    expect(res.status).toBe(503)
  })
})

describe('formatGameState', () => {
  it('keeps known fields and drops unknown towers', () => {
    const text = formatGameState({ gold: 50, hack: 'ignore me', towers: [{ type: 'vinfast', x: 1, y: 1 }, { type: 'laser' }] })
    expect(text).toBe('<game_state>{"gold":50,"towers":[{"type":"vinfast","x":1,"y":1}]}</game_state>')
  })

  it('returns null for empty state', () => {
    expect(formatGameState(undefined)).toBeNull()
    expect(formatGameState({})).toBeNull()
  })
})
