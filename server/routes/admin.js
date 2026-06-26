import { Router } from 'express';
import User from '../models/User.js';
import ChatHistory from '../models/ChatHistory.js';
import { authenticate, adminOnly } from '../middleware/auth.js';

const router = Router();

// GET /api/admin/users — List all users (admin only)
router.get('/users', authenticate, adminOnly, async (req, res) => {
  try {
    const search = req.query.search || '';
    const query = search
      ? {
          $or: [
            { name: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } }
          ]
        }
      : {};

    const users = await User.find(query)
      .select('name email level role avatar joinedDate lastActiveDate')
      .sort({ createdAt: -1 });

    const userList = users.map(u => ({
      id: u._id,
      name: u.name,
      email: u.email,
      level: u.level,
      role: u.role,
      avatar: u.avatar,
      status: 'Active',
      joinedDate: u.joinedDate
    }));

    res.json({ users: userList });
  } catch (error) {
    console.error('Admin users error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

// DELETE /api/admin/users/:id — Delete/suspend user (admin only)
router.delete('/users/:id', authenticate, adminOnly, async (req, res) => {
  try {
    const userId = req.params.id;

    // Prevent admin from deleting themselves
    if (userId === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot delete your own admin account.' });
    }

    const user = await User.findByIdAndDelete(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Also clean up their chat history
    await ChatHistory.deleteMany({ userId });

    res.json({ success: true, message: `User ${user.name} has been removed.` });
  } catch (error) {
    console.error('Admin delete error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/admin/stats — Get platform stats (admin only)
router.get('/stats', authenticate, adminOnly, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalChats = await ChatHistory.countDocuments();
    const totalLessons = await User.aggregate([
      { $group: { _id: null, total: { $sum: '$lessonsCompleted' } } }
    ]);

    const levelDistribution = await User.aggregate([
      { $group: { _id: '$level', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      totalUsers,
      totalChats,
      totalLessonsCompleted: totalLessons[0]?.total || 0,
      levelDistribution
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

export default router;
