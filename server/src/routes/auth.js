import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

router.post('/register', async (req, res) => {
  const { username, password } = req.body ?? {};
  if (typeof username !== 'string' || username.trim().length < 3) {
    return res.status(400).json({ error: 'Username must be at least 3 characters' });
  }
  if (typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  const trimmed = username.trim();
  if (await User.findOne({ username: trimmed })) {
    return res.status(409).json({ error: 'Username already taken' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ username: trimmed, passwordHash });

  return res.status(201).json({
    token: signToken(user),
    user: { id: user._id, username: user.username, highScore: user.highScore },
  });
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body ?? {};
  if (typeof username !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  const user = await User.findOne({ username: username.trim() });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  return res.json({
    token: signToken(user),
    user: {
      id: user._id,
      username: user.username,
      highScore: user.highScore,
      savedProgress: user.savedProgress,
    },
  });
});

router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.user.id).select('-passwordHash');
  if (!user) return res.status(404).json({ error: 'User not found' });
  return res.json({ user });
});

router.put('/progress', requireAuth, async (req, res) => {
  const { wave, gold, lives, towers } = req.body ?? {};
  if (typeof wave !== 'number' || typeof gold !== 'number' || typeof lives !== 'number' || !Array.isArray(towers)) {
    return res.status(400).json({ error: 'Valid wave, gold, lives, and towers are required' });
  }

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { savedProgress: { wave, gold, lives, towers } },
    { new: true }
  ).select('-passwordHash');

  return res.json({ savedProgress: user.savedProgress });
});

export default router;