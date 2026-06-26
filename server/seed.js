import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const MOCK_USERS = [
  {
    name: 'Alex Johnson',
    email: 'alex@example.com',
    password: 'password123',
    avatar: '👨‍💻',
    level: 'B2',
    xp: 2850,
    maxXp: 5000,
    streak: 42,
    coins: 380,
    lessonsCompleted: 47,
    speakingScore: 72,
    vocabularyScore: 85,
    grammarScore: 68,
    readingScore: 79,
    writingScore: 65,
    listeningScore: 74,
    certificates: 3,
    badges: ['first_lesson', 'week_streak', 'vocab_master', 'grammar_guru', 'speaker'],
    joinedDate: '2025-01-15',
    country: 'United States',
    studyGoal: 30,
    studyGoalMet: 22,
    completedTopics: ['a1/alphabet-&-sounds', 'a1/numbers-&-counting', 'a2/daily-routine'],
    role: 'student'
  },
  {
    name: 'Emma Watson',
    email: 'emma@example.com',
    password: 'password123',
    avatar: '👩‍🏫',
    level: 'C1',
    xp: 2600,
    maxXp: 5000,
    streak: 35,
    coins: 520,
    lessonsCompleted: 62,
    speakingScore: 88,
    vocabularyScore: 92,
    grammarScore: 85,
    readingScore: 90,
    writingScore: 81,
    listeningScore: 86,
    certificates: 5,
    badges: ['first_lesson', 'vocab_master', 'grammar_guru', 'speaker'],
    joinedDate: '2025-02-10',
    country: 'United Kingdom',
    studyGoal: 45,
    studyGoalMet: 40,
    completedTopics: [],
    role: 'admin' // Emma is admin/teacher
  },
  {
    name: 'Lucas Silva',
    email: 'lucas@example.com',
    password: 'password123',
    avatar: '👨‍🎓',
    level: 'A2',
    xp: 2420,
    maxXp: 5000,
    streak: 18,
    coins: 210,
    lessonsCompleted: 15,
    speakingScore: 58,
    vocabularyScore: 62,
    grammarScore: 55,
    readingScore: 60,
    writingScore: 50,
    listeningScore: 56,
    certificates: 1,
    badges: ['first_lesson'],
    joinedDate: '2025-04-01',
    country: 'Brazil',
    studyGoal: 20,
    studyGoalMet: 12,
    completedTopics: [],
    role: 'student'
  },
  {
    name: 'Kenji Sato',
    email: 'kenji@example.com',
    password: 'password123',
    avatar: '👨‍🍳',
    level: 'B1',
    xp: 1980,
    maxXp: 5000,
    streak: 25,
    coins: 290,
    lessonsCompleted: 31,
    speakingScore: 68,
    vocabularyScore: 75,
    grammarScore: 70,
    readingScore: 72,
    writingScore: 64,
    listeningScore: 70,
    certificates: 2,
    badges: ['first_lesson', 'week_streak'],
    joinedDate: '2025-03-05',
    country: 'Japan',
    studyGoal: 30,
    studyGoalMet: 18,
    completedTopics: [],
    role: 'student'
  },
  {
    name: 'Fatima Al-Sayed',
    email: 'fatima@example.com',
    password: 'password123',
    avatar: '👩‍🚀',
    level: 'C2',
    xp: 1850,
    maxXp: 5000,
    streak: 10,
    coins: 410,
    lessonsCompleted: 78,
    speakingScore: 94,
    vocabularyScore: 96,
    grammarScore: 92,
    readingScore: 95,
    writingScore: 90,
    listeningScore: 92,
    certificates: 8,
    badges: ['first_lesson', 'vocab_master', 'grammar_guru', 'speaker'],
    joinedDate: '2025-01-20',
    country: 'Egypt',
    studyGoal: 60,
    studyGoalMet: 52,
    completedTopics: [],
    role: 'student'
  },
  {
    name: 'Hans Mueller',
    email: 'hans@example.com',
    password: 'password123',
    avatar: '👨‍✈️',
    level: 'B2',
    xp: 1720,
    maxXp: 5000,
    streak: 5,
    coins: 180,
    lessonsCompleted: 28,
    speakingScore: 74,
    vocabularyScore: 78,
    grammarScore: 72,
    readingScore: 76,
    writingScore: 68,
    listeningScore: 73,
    certificates: 2,
    badges: ['first_lesson'],
    joinedDate: '2025-05-12',
    country: 'Germany',
    studyGoal: 30,
    studyGoalMet: 10,
    completedTopics: [],
    role: 'student'
  },
  {
    name: 'Platform Admin',
    email: 'admin@example.com',
    password: 'password123',
    avatar: '🛡️',
    level: 'C2',
    xp: 9999,
    maxXp: 10000,
    streak: 99,
    coins: 999,
    lessonsCompleted: 100,
    speakingScore: 99,
    vocabularyScore: 99,
    grammarScore: 99,
    readingScore: 99,
    writingScore: 99,
    listeningScore: 99,
    certificates: 10,
    badges: ['first_lesson', 'vocab_master', 'grammar_guru', 'speaker'],
    joinedDate: '2025-01-01',
    country: 'United States',
    studyGoal: 60,
    studyGoalMet: 60,
    completedTopics: [],
    role: 'admin'
  }
];

export const seedDatabase = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount > 0) {
      console.log('Database already has users. Skipping seeder.');
      return;
    }

    console.log('Seeding mock users...');
    // We save each user individually so that the Mongoose pre-save hook handles bcrypt password hashing
    for (const u of MOCK_USERS) {
      const user = new User(u);
      await user.save();
    }
    console.log('Successfully seeded database with mock users.');
  } catch (error) {
    console.error('Database seeding error:', error);
  }
};

// If run directly
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
      console.log('MongoDB connected for seeding.');
      await seedDatabase();
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch((err) => {
      console.error('MongoDB connection error in seed script:', err);
      process.exit(1);
    });
}
