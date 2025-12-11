import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import usersModel from '../models/usersModel.js';
import dotenv from 'dotenv';

dotenv.config();

const createAdminUser = async () => {
  try {
    // Connect to MongoDB using production URL
    const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017/museum_database';
    await mongoose.connect(mongoUrl);
    console.log('Connected to MongoDB:', mongoUrl);

    // Check if admin user already exists
    const existingAdmin = await usersModel.findOne({ 
      $or: [
        { username: 'admin' },
        { email: 'admin@museum.af' }
      ]
    });

    if (existingAdmin) {
      console.log('Admin user already exists:');
      console.log('Username:', existingAdmin.username);
      console.log('Email:', existingAdmin.email);
      console.log('Role:', existingAdmin.role);
      
      // Update password if needed
      const isPasswordValid = await bcrypt.compare('admin123', existingAdmin.password);
      if (!isPasswordValid) {
        console.log('Updating password...');
        const saltRounds = 15;
        const hashedPassword = await bcrypt.hash('admin123', saltRounds);
        existingAdmin.password = hashedPassword;
        await existingAdmin.save();
        console.log('Password updated successfully!');
      } else {
        console.log('Password is already correct');
      }
      return;
    }

    // Hash the password
    const saltRounds = 15;
    const hashedPassword = await bcrypt.hash('admin123', saltRounds);

    // Create admin user
    const adminUser = new usersModel({
      firstName: {
        en: 'Admin',
        fa: 'مدیر'
      },
      lastName: {
        en: 'User',
        fa: 'کاربر'
      },
      username: 'admin',
      email: 'admin@museum.af',
      password: hashedPassword,
      role: 'admin',
      gender: 'Male'
    });

    await adminUser.save();
    console.log('✅ Admin user created successfully!');
    console.log('Username: admin');
    console.log('Email: admin@museum.af');
    console.log('Password: admin123');
    console.log('Role: admin');

  } catch (error) {
    console.error('❌ Error creating admin user:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

createAdminUser();