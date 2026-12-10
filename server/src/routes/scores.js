import { Router } from 'express';
import Score from '../models/Score.js';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', async (_req, res) => {
  const scores = await Score.find().sort({ score: -1, wave: -1 }).limit(20).lean();
  return res.json({ scores });
});

router.post('/', requireAuth, async (req, res) => {
  const { score, wave } = req.body ?? {};
  if (typeof score !== 'number' || score < 0 || typeof wave !== 'number' || wave < 1) {
    return res.status(400).json({ error: 'Valid numeric score and wave are required' });
  }

  const entry = await Score.create({
    user: req.user.id,
    username: req.user.username,
    score,
    wave,
  });

  await User.findByIdAndUpdate(req.user.id, { $max: { highScore: score } });
  return res.status(201).json({ entry });
});

export default router;