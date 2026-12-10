import { describe, it, expect, vi } from 'vitest'
import request from 'supertest'
import { ApiError } from '@google/genai'
import { createApp } from '../src/app.js'
import { formatGameState } from '../src/chat/prompt.js'

function appWith(create) {
  const client = { models: { generateContent: create } }
  return createApp({ chat: { getClient: () => client } })
}

const reply = (text) => ({ text })
const ask = (app, body) => request(app).post('/api/chat').send(body)

describe('POST /api/chat', () => {
  it('returns the Tactician reply', async () => {
    const create = vi.fn().mockResolvedValue(reply('Build a VinFast near the first bend.'))
    const res = await ask(appWith(create), { messages: [{ role: 'user', content: 'What should I build?' }] })

    expect(res.status).toBe(200)
    expect(res.body).toEqual({ reply: 'Build a VinFast near the first bend.' })
    const params = create.mock.calls[0][0]
    expect(params.config.systemInstruction).toContain('VinFast')
    expect(params.contents).toEqual([{ role: 'user', parts: [{ text: 'What should I build?' }] }])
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

    const contents = create.mock.calls[0][0].contents
    expect(contents[1].role).toBe('model')
    const last = contents.at(-1)
    expect(last.parts[0].text).toContain('"wave":3')
    expect(last.parts[1].text).toBe('help')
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

  it('answers politely when the reply is blocked or empty', async () => {
    const create = vi.fn().mockResolvedValue({ text: undefined })
    const res = await ask(appWith(create), { messages: [{ role: 'user', content: 'x' }] })
    expect(res.status).toBe(200)
    expect(res.body.reply).toMatch(/can't help/)
  })

  it('retries on the fallback model when the main one is overloaded', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const create = vi.fn()
      .mockRejectedValueOnce(new ApiError({ message: 'high demand', status: 503 }))
      .mockResolvedValueOnce(reply('Fallback answer'))
    const res = await ask(appWith(create), { messages: [{ role: 'user', content: 'x' }] })
    expect(res.body).toEqual({ reply: 'Fallback answer' })
    expect(create.mock.calls[0][0].model).not.toBe(create.mock.calls[1][0].model)
  })

  it('maps rate limits to 429 when both models fail', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const create = vi.fn().mockRejectedValue(new ApiError({ message: 'quota', status: 429 }))
    const res = await ask(appWith(create), { messages: [{ role: 'user', content: 'x' }] })
    expect(res.status).toBe(429)
    expect(res.body.error).toMatch(/busy/)
  })

  it('maps a rejected API key to 503', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const create = vi.fn().mockRejectedValue(new ApiError({ message: 'denied', status: 403 }))
    const res = await ask(appWith(create), { messages: [{ role: 'user', content: 'x' }] })
    expect(res.status).toBe(503)
  })

  it('returns 503 when no API key is set', async () => {
    const app = createApp({ chat: { getClient: () => null } })
    const res = await ask(app, { messages: [{ role: 'user', content: 'x' }] })
    expect(res.status).toBe(503)
    expect(res.body.error).toMatch(/not configured/)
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
