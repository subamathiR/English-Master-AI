import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  avatar: {
    type: String,
    default: '👩‍🎤'
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other', ''],
    default: ''
  },
  role: {
    type: String,
    enum: ['student', 'teacher', 'admin'],
    default: 'student'
  },
  level: {
    type: String,
    enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
    default: 'A1'
  },
  xp: { type: Number, default: 0 },
  maxXp: { type: Number, default: 5000 },
  coins: { type: Number, default: 50 },
  streak: { type: Number, default: 1 },
  studyGoal: { type: Number, default: 30 },
  studyGoalMet: { type: Number, default: 0 },
  lessonsCompleted: { type: Number, default: 0 },
  completedTopics: [{ type: String }],
  badges: [{ type: String }],
  certificates: { type: Number, default: 0 },
  country: { type: String, default: '' },

  // Skill scores (0–100)
  speakingScore: { type: Number, default: 0 },
  vocabularyScore: { type: Number, default: 0 },
  grammarScore: { type: Number, default: 0 },
  readingScore: { type: Number, default: 0 },
  writingScore: { type: Number, default: 0 },
  listeningScore: { type: Number, default: 0 },

  joinedDate: { type: Date, default: Date.now },
  lastActiveDate: { type: Date, default: Date.now }
}, {
  timestamps: true
});

const inferGenderFromName = (name) => {
  const nameLower = (name || '').toLowerCase().trim();
  if (!nameLower) return 'other';

  const femaleNames = [
    'meena', 'haritha', 'maneesha', 'gunashri', 'priya', 'devi', 'shri', 'harshini', 
    'reena', 'divya', 'amritha', 'nisha', 'harini', 'emma', 'fatima', 'girl', 
    'jane', 'sarah', 'mary', 'elizabeth', 'linda', 'susan', 'jessica', 'karen', 
    'nancy', 'anita', 'kavita', 'pooja', 'jyoti', 'geeta', 'radha', 'sunita', 
    'sneha', 'neha', 'swati', 'shruti', 'preeti', 'deepa', 'meera', 'rekha'
  ];

  const maleNames = [
    'ram', 'santhosh', 'roshan', 'alex', 'john', 'lucas', 'kenji', 'hans', 
    'boy', 'david', 'james', 'michael', 'robert', 'william', 'joseph', 'sanjay', 
    'rahul', 'amit', 'abhishek', 'vihaan', 'aarav', 'arjun', 'anil', 'sunil', 
    'vijay', 'raj', 'ravi', 'rahim', 'kabir', 'vikram', 'ajay', 'karan', 'arun',
    'xyz', 'test user', 'example'
  ];

  // 1. Direct name match or starts with/ends with word boundary matches
  for (const f of femaleNames) {
    if (nameLower === f || nameLower.startsWith(f + ' ') || nameLower.endsWith(' ' + f)) {
      return 'female';
    }
  }
  for (const m of maleNames) {
    if (nameLower === m || nameLower.startsWith(m + ' ') || nameLower.endsWith(' ' + m)) {
      return 'male';
    }
  }

  // 2. Keyword/substring matching
  for (const f of femaleNames) {
    if (nameLower.includes(f)) return 'female';
  }
  for (const m of maleNames) {
    if (nameLower.includes(m)) return 'male';
  }

  // 3. Fallback suffixes (common in Indian names)
  if (nameLower.endsWith('devi') || nameLower.endsWith('shri') || nameLower.endsWith('ini') || nameLower.endsWith('itha') || nameLower.endsWith('isha')) {
    return 'female';
  }

  return 'other';
};

const getDiceBearAvatar = (name) => {
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name || 'User')}&charsLimit=1`;
};

// Automatically set gender and avatar based on name or gender
userSchema.pre('save', function (next) {
  // If gender is other or not set, infer it
  if (!this.gender || this.gender === 'other') {
    this.gender = inferGenderFromName(this.name);
  }

  // If avatar is not set properly, or is default/rockstar/neutral/outdated URL/style
  if (
    !this.avatar ||
    this.avatar === '👩‍🎤' ||
    this.avatar === '👤' ||
    this.avatar.includes('avatar.iran.liara.run') ||
    this.avatar.includes('avataaars')
  ) {
    this.avatar = getDiceBearAvatar(this.name);
  }
  next();
});

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Return user data without password
userSchema.methods.toPublicJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.__v;
  return obj;
};

const User = mongoose.model('User', userSchema);
export default User;
