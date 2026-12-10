import mongoose from 'mongoose'
import { createApp } from './app.js'

const port = process.env.PORT || 3000
await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/towerdefense')
createApp().listen(port, () => console.log(`API on http://localhost:${port}`))
