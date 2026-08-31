import { Router } from 'express';
import User from '../models/User.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

const LEVEL_ORDER = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

// PUT /api/users/profile — Update profile details
router.put('/profile', authenticate, async (req, res) => {
  try {
    const { name, country, studyGoal, avatar, gender } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    if (name) user.name = name;
    if (country) user.country = country;
    if (studyGoal) user.studyGoal = studyGoal;
    
    if (gender !== undefined) {
      user.gender = gender;
      if (gender === 'male') {
        user.avatar = 'https://avatar.iran.liara.run/public/boy';
      } else if (gender === 'female') {
        user.avatar = 'https://avatar.iran.liara.run/public/girl';
      } else if (gender === 'other') {
        user.avatar = '👤';
      }
    }
    
    if (avatar) user.avatar = avatar;

    await user.save();
    res.json({ success: true, user: user.toPublicJSON() });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

// POST /api/users/activity — Complete an activity (XP, scores, badges, level-up)
router.post('/activity', authenticate, async (req, res) => {
  try {
    const { activityType, details = {} } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    let leveledUp = false;
    let newLevel = user.level;
    const newBadges = [];

    // 1. Award XP and handle level up
    if (details.xp) {
      let newXP = user.xp + details.xp;
      let currentLevel = user.level;

      while (newXP >= user.maxXp) {
        const idx = LEVEL_ORDER.indexOf(currentLevel);
        if (idx !== -1 && idx < LEVEL_ORDER.length - 1) {
          newXP -= user.maxXp;
          currentLevel = LEVEL_ORDER[idx + 1];
          leveledUp = true;
        } else {
          newXP = user.maxXp;
          break;
        }
      }

      user.xp = newXP;
      if (leveledUp) {
        user.level = currentLevel;
        newLevel = currentLevel;
        if (!user.badges.includes('first_steps') && currentLevel !== 'A1') {
          user.badges.push('first_steps');
          newBadges.push('first_steps');
        }
      }
    }

    // 2. Award coins
    if (details.coins) {
      user.coins += details.coins;
    } else if (details.xp) {
      user.coins += Math.max(1, Math.round(details.xp / 5));
    }

    // 3. Update skill scores
    const scoreValue = details.score !== undefined ? details.score : 75;

    if (activityType === 'quiz' || activityType === 'grammar') {
      user.grammarScore = user.grammarScore ? Math.round((user.grammarScore + scoreValue) / 2) : scoreValue;
      if (user.grammarScore >= 80 && !user.badges.includes('grammar_guru')) {
        user.badges.push('grammar_guru');
        newBadges.push('grammar_guru');
      }
    } else if (activityType === 'speaking') {
      user.speakingScore = user.speakingScore ? Math.round((user.speakingScore + scoreValue) / 2) : scoreValue;
      if (user.speakingScore >= 80 && !user.badges.includes('speaker')) {
        user.badges.push('speaker');
        newBadges.push('speaker');
      }
    } else if (activityType === 'writing') {
      user.writingScore = user.writingScore ? Math.round((user.writingScore + scoreValue) / 2) : scoreValue;
      if (user.writingScore >= 80 && !user.badges.includes('writer')) {
        user.badges.push('writer');
        newBadges.push('writer');
      }
    } else if (activityType === 'reading') {
      user.readingScore = user.readingScore ? Math.round((user.readingScore + scoreValue) / 2) : scoreValue;
    } else if (activityType === 'listening') {
      user.listeningScore = user.listeningScore ? Math.round((user.listeningScore + scoreValue) / 2) : scoreValue;
    } else if (activityType === 'game') {
      user.vocabularyScore = Math.min(100, (user.vocabularyScore || 50) + 2);
      if (user.vocabularyScore >= 80 && !user.badges.includes('vocab_master')) {
        user.badges.push('vocab_master');
        newBadges.push('vocab_master');
      }
    }

    // 4. Update completions
    if (activityType === 'lesson') {
      user.lessonsCompleted += 1;
      if (details.topic && !user.completedTopics.includes(details.topic)) {
        user.completedTopics.push(details.topic);
      }
    }

    // 5. Update study goal progress
    user.studyGoalMet = Math.min(user.studyGoal, user.studyGoalMet + (details.xp || 10));

    // 6. Streak badge
    if (user.streak >= 10 && !user.badges.includes('week_streak')) {
      user.badges.push('week_streak');
      newBadges.push('week_streak');
    }

    user.lastActiveDate = new Date();
    await user.save();

    res.json({
      success: true,
      user: user.toPublicJSON(),
      leveledUp,
      newLevel,
      newBadges,
      xpAwarded: details.xp || 0
    });
  } catch (error) {
    console.error('Activity error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/users/progress — Get full progress data
router.get('/progress', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    res.json({
      level: user.level,
      xp: user.xp,
      maxXp: user.maxXp,
      streak: user.streak,
      coins: user.coins,
      lessonsCompleted: user.lessonsCompleted,
      badges: user.badges,
      certificates: user.certificates,
      scores: {
        speaking: user.speakingScore,
        vocabulary: user.vocabularyScore,
        grammar: user.grammarScore,
        reading: user.readingScore,
        writing: user.writingScore,
        listening: user.listeningScore
      },
      studyGoal: user.studyGoal,
      studyGoalMet: user.studyGoalMet,
      completedTopics: user.completedTopics
    });
  } catch (error) {
    console.error('Progress error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

export default router;
