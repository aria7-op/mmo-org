import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import usersModel from '../models/usersModel.js';
import dotenv from 'dotenv';

dotenv.config();

const createAdminUser = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URL || 'mongodb://localhost:27017/museum_database');
    console.log('Connected to MongoDB');

    // Check if admin user already exists
    const existingAdmin = await usersModel.findOne({ 
      $or: [
        { username: 'admin' },
        { email: 'admin@museum.af' }
      ]
    });

    if (existingAdmin) {
      console.log('Admin user already exists');
      // Update the existing admin user with username if missing
      if (!existingAdmin.username) {
        existingAdmin.username = 'admin';
        await existingAdmin.save();
        console.log('Updated existing admin user with username');
      }
      return;
    }

    // Hash the password
    const saltRounds = 15;
    const hashedPassword = await bcrypt.hash('admin123', saltRounds);

    // Create admin user
    const adminUser = new usersModel({
      firstName: 'Admin',
      lastName: 'User',
      username: 'admin',
      email: 'admin@museum.af',
      password: hashedPassword,
      role: 'admin',
      gender: 'Male'
    });

    await adminUser.save();
    console.log('Admin user created successfully!');
    console.log('Username: admin');
    console.log('Password: admin123');
    console.log('Email: admin@museum.af');

  } catch (error) {
    console.error('Error creating admin user:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

createAdminUser();