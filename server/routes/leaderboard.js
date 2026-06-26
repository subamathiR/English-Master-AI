import { Router } from 'express';
import User from '../models/User.js';

const router = Router();

// GET /api/leaderboard — Get top users sorted by XP
router.get('/', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);

    const users = await User.find()
      .select('name avatar level xp streak country')
      .sort({ xp: -1 })
      .limit(limit);

    const leaderboard = users.map((u, i) => ({
      rank: i + 1,
      id: u._id,
      name: u.name,
      avatar: u.avatar,
      level: u.level,
      xp: u.xp,
      streak: u.streak,
      country: u.country
    }));

    res.json({ leaderboard });
  } catch (error) {
    console.error('Leaderboard error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

export default router;
