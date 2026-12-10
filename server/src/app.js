import express from 'express'
import { createChatRouter } from './routes/chat.js'

export function createApp({ chat } = {}) {
  const app = express()
  app.use(express.json())
  app.get('/api/health', (req, res) => res.json({ ok: true }))
  app.use('/api/chat', createChatRouter(chat))
  return app
}
