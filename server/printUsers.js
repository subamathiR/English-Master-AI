import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const printUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('--- MongoDB Connected ---');
    
    const users = await User.find().select('-password -__v');
    console.log(`Total Users in Database: ${users.length}\n`);
    
    users.forEach((user, idx) => {
      console.log(`[User #${idx + 1}]`);
      console.log(JSON.stringify(user, null, 2));
      console.log('----------------------------------------');
    });

    await mongoose.disconnect();
  } catch (error) {
    console.error('Error fetching users from database:', error);
  }
};

printUsers();
