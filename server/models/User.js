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
