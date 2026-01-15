import mongoose from 'mongoose';
import dotenv from 'dotenv';
import usersModel from '../models/usersModel.js';
import bcrypt from 'bcrypt';

dotenv.config();

const checkAdminUsers = async () => {
  try {
    // Connect to MongoDB
    const mongoUrl = process.env.MONGODB_URI || process.env.MONGO_URL || 'mongodb://localhost:27017/mmodb';
    console.log('🔌 Connecting to MongoDB:', mongoUrl.replace(/\/\/.*@/, '//***:***@')); // Hide credentials
    
    await mongoose.connect(mongoUrl);
    console.log('✅ Connected to MongoDB\n');

    // Find all admin users
    const adminUsers = await usersModel.find({
      $or: [
        { role: 'admin' },
        { role: 'Admin' },
        { role: 'superadmin' },
        { role: 'super_admin' },
        { username: 'admin' },
        { email: 'admin@mmo.org.af' }
      ]
    }).select('username email role firstName lastName createdAt');

    console.log('=== Admin Users Found ===\n');
    
    if (adminUsers.length === 0) {
      console.log('❌ No admin users found in database');
      console.log('\n💡 To create an admin user, run:');
      console.log('   node scripts/create-admin-ngo.js\n');
    } else {
      adminUsers.forEach((user, index) => {
        console.log(`User ${index + 1}:`);
        console.log(`  Username: ${user.username || 'N/A'}`);
        console.log(`  Email: ${user.email || 'N/A'}`);
        console.log(`  Role: ${user.role || 'N/A'}`);
        console.log(`  Name: ${user.firstName?.en || user.firstName || 'N/A'} ${user.lastName?.en || user.lastName || 'N/A'}`);
        console.log(`  Created: ${user.createdAt || 'N/A'}`);
        console.log('');
      });
    }

    // Also check for any users with admin-like usernames
    const allUsers = await usersModel.find({})
      .select('username email role')
      .limit(20)
      .sort({ createdAt: -1 });

    if (allUsers.length > 0) {
      console.log('=== Recent Users (Last 20) ===\n');
      allUsers.forEach((user, index) => {
        console.log(`${index + 1}. ${user.username || 'N/A'} | ${user.email || 'N/A'} | Role: ${user.role || 'N/A'}`);
      });
    }

    // Test password for admin user if found
    if (adminUsers.length > 0) {
      const admin = adminUsers[0];
      console.log('\n=== Testing Default Password ===\n');
      
      // Get full user with password
      const fullAdmin = await usersModel.findById(admin._id);
      
      if (fullAdmin && fullAdmin.password) {
        const testPasswords = ['admin123', 'admin', 'password', 'Admin123', 'ADMIN123'];
        
        for (const testPassword of testPasswords) {
          const isValid = await bcrypt.compare(testPassword, fullAdmin.password);
          if (isValid) {
            console.log(`✅ Password match found: "${testPassword}"`);
            console.log(`   Username: ${fullAdmin.username || fullAdmin.email}`);
            break;
          }
        }
      }
    }

  } catch (error) {
    console.error('❌ Error checking users:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
};

checkAdminUsers();

