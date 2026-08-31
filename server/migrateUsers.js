import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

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

const inferGenderFromName = (name) => {
  const nameLower = (name || '').toLowerCase().trim();
  if (!nameLower) return 'other';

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

const runMigration = async () => {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected.');

    const users = await User.find();
    console.log(`Found ${users.length} users to inspect.`);

    let updatedCount = 0;

    for (const user of users) {
      const inferred = inferGenderFromName(user.name);
      let newGender = inferred;
      let newAvatar = getDiceBearAvatar(user.name);

      // Check if user gender or avatar is different from inferred, or contains iran.liara.run or avataaars
      if (
        user.gender !== newGender ||
        user.avatar !== newAvatar ||
        user.avatar.includes('avatar.iran.liara.run') ||
        user.avatar.includes('avataaars') ||
        user.avatar === '👩‍🎤' ||
        user.avatar === '👤'
      ) {
        console.log(`Updating user: ${user.name}`);
        console.log(`  Old Gender: "${user.gender}", New Gender: "${newGender}"`);
        console.log(`  Old Avatar: "${user.avatar}", New Avatar: "${newAvatar}"`);

        user.gender = newGender;
        user.avatar = newAvatar;
        
        await User.updateOne(
          { _id: user._id },
          { $set: { gender: newGender, avatar: newAvatar } }
        );
        updatedCount++;
      }
    }

    console.log(`Migration finished. Updated ${updatedCount} users.`);
    await mongoose.disconnect();
  } catch (error) {
    console.error('Migration error:', error);
  }
};

runMigration();
