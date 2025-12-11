import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import usersModel from '../models/usersModel.js';

dotenv.config();

const createAdminUser = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URL || process.env.MONGODB_URI || 'mongodb://localhost:27017/mmodb');
    console.log('✅ Connected to MongoDB');

    const existingAdmin = await usersModel.findOne({ 
      $or: [
        { username: 'admin' },
        { email: 'admin@mmo.org.af' }
      ]
    });

    if (existingAdmin) {
      console.log('ℹ️  Admin user already exists');
      return;
    }

    const saltRounds = 15;
    const hashedPassword = await bcrypt.hash('admin123', saltRounds);

    const adminUser = new usersModel({
      firstName: {
        en: 'Admin',
        per: 'مدیر',
        ps: 'اداره کوونکی'
      },
      lastName: {
        en: 'User',
        per: 'کاربر',
        ps: 'کارن'
      },
      username: 'admin',
      email: 'admin@mmo.org.af',
      password: hashedPassword,
      role: 'admin',
      gender: 'Male'
    });

    await adminUser.save();
    console.log('✅ Admin user created successfully!');
    console.log('   Username: admin');
    console.log('   Password: admin123');
    console.log('   Email: admin@mmo.org.af');

  } catch (error) {
    console.error('❌ Error creating admin user:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
};

createAdminUser();


