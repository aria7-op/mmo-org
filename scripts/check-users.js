import mongoose from 'mongoose';
import usersModel from '../models/usersModel.js';
import dotenv from 'dotenv';

dotenv.config();

const checkUsers = async () => {
  try {
    // Connect to MongoDB
    const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017/museum_database';
    await mongoose.connect(mongoUrl);
    console.log('Connected to MongoDB:', mongoUrl);

    // Find all users
    const users = await usersModel.find({});
    console.log('\n=== ALL USERS ===');
    console.log('Total users:', users.length);
    
    users.forEach((user, index) => {
      console.log(`\nUser ${index + 1}:`);
      console.log('  ID:', user._id);
      console.log('  Username:', user.username);
      console.log('  Email:', user.email);
      console.log('  Role:', user.role);
      console.log('  First Name:', user.firstName);
      console.log('  Last Name:', user.lastName);
    });

    // Check specifically for admin users
    console.log('\n=== ADMIN USERS ===');
    const adminUsers = await usersModel.find({
      $or: [
        { username: 'admin' },
        { email: 'admin@museum.af' }
      ]
    });
    
    console.log('Found admin users:', adminUsers.length);
    adminUsers.forEach((user, index) => {
      console.log(`\nAdmin User ${index + 1}:`);
      console.log('  ID:', user._id);
      console.log('  Username:', user.username);
      console.log('  Email:', user.email);
      console.log('  Role:', user.role);
      console.log('  Role type:', typeof user.role);
      console.log('  Has password:', !!user.password);
    });

    // Test the exact query used in login
    console.log('\n=== LOGIN QUERY TEST ===');
    const loginQuery = {
      $or: [
        { username: 'admin@museum.af' },
        { email: 'admin@museum.af' }
      ],
      role: { $in: ['admin', 'super_admin', 'Admin', 'Super Admin'] }
    };
    
    console.log('Login query:', JSON.stringify(loginQuery, null, 2));
    const loginResult = await usersModel.findOne(loginQuery);
    console.log('Login query result:', loginResult ? 'FOUND' : 'NOT FOUND');
    
    if (loginResult) {
      console.log('Found user details:', {
        username: loginResult.username,
        email: loginResult.email,
        role: loginResult.role
      });
    }

  } catch (error) {
    console.error('Error checking users:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB');
  }
};

checkUsers();