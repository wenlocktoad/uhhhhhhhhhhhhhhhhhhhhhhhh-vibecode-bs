import mongoose from 'mongoose'
import { createApp } from './app.js'

const port = process.env.PORT || 3000
const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/towerdefense'

createApp().listen(port, () => console.log(`API on http://localhost:${port}`))

mongoose
  .connect(uri, { serverSelectionTimeoutMS: 5000 })
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.warn(`MongoDB unavailable, routes that need the database will fail: ${err.message}`))
