import { Router } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, level, gender } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: 'An account with this email already exists.' });
    }

    let avatar = '👤';
    if (gender === 'male') {
      avatar = 'https://avatar.iran.liara.run/public/boy';
    } else if (gender === 'female') {
      avatar = 'https://avatar.iran.liara.run/public/girl';
    } else if (gender === 'other') {
      avatar = '👤';
    }

    const user = new User({
      name,
      email: email.toLowerCase(),
      password,
      level: level || 'A1',
      gender: gender || '',
      avatar,
      xp: 100,
      streak: 1,
      badges: ['first_lesson']
    });

    await user.save();

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: user.toPublicJSON()
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Server error during registration.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // Update last active
    user.lastActiveDate = new Date();
    await user.save();

    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      user: user.toPublicJSON()
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login.' });
  }
});

// POST /api/auth/google — Authenticate with Google
router.post('/google', async (req, res) => {
  try {
    const { email, name, avatar, gender, googleId } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required from Google profile.' });
    }

    let user = await User.findOne({ email: email.toLowerCase() });
    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      // Generate a secure random password since schema requires one
      const randomPassword = Math.random().toString(36).slice(-10) + 'A1!';

      // Set avatar illustration based on selected gender
      let finalAvatar = avatar;
      if (gender === 'male') {
        finalAvatar = 'https://avatar.iran.liara.run/public/boy';
      } else if (gender === 'female') {
        finalAvatar = 'https://avatar.iran.liara.run/public/girl';
      } else if (gender === 'other' || !finalAvatar || finalAvatar === '👩‍🎤') {
        finalAvatar = '👤';
      }

      user = new User({
        name: name || 'Google User',
        email: email.toLowerCase(),
        password: randomPassword,
        avatar: finalAvatar,
        gender: gender || '',
        level: 'A1',
        xp: 100,
        streak: 1,
        badges: ['first_lesson']
      });

      await user.save();
    } else {
      // If user exists and doesn't have a gender, update if provided
      let shouldSave = false;
      if (gender && !user.gender) {
        user.gender = gender;
        shouldSave = true;
        
        // Also update avatar if we set gender
        if (gender === 'male') {
          user.avatar = 'https://avatar.iran.liara.run/public/boy';
        } else if (gender === 'female') {
          user.avatar = 'https://avatar.iran.liara.run/public/girl';
        } else if (gender === 'other') {
          user.avatar = '👤';
        }
      }
      
      // Update last active
      user.lastActiveDate = new Date();
      shouldSave = true;
      
      if (shouldSave) {
        await user.save();
      }
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      user: user.toPublicJSON(),
      isNewUser
    });
  } catch (error) {
    console.error('Google login error:', error);
    res.status(500).json({ message: 'Server error during Google login.' });
  }
});

// GET /api/auth/me — Get current user profile
router.get('/me', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json({ user: user.toPublicJSON() });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

export default router;
