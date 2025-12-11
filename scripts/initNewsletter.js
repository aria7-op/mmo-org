import mongoose from 'mongoose';
import Newsletter from '../models/newsletterModel.js';
import connectDB from '../config/database.js';

const initNewsletter = async () => {
  try {
    // Connect to database
    await connectDB();
    console.log('✅ Connected to database');

    // Create newsletter collection if it doesn't exist
    const collections = await mongoose.connection.db.listCollections().toArray();
    const newsletterExists = collections.some(col => col.name === 'newsletters');
    
    if (!newsletterExists) {
      console.log('📧 Creating newsletters collection...');
      await Newsletter.createIndexes();
      console.log('✅ Newsletters collection created with indexes');
    } else {
      console.log('✅ Newsletters collection already exists');
    }

    // Test data insertion
    const testEmail = 'test@example.com';
    const existingTest = await Newsletter.findByEmail(testEmail);
    
    if (!existingTest) {
      const testSubscriber = new Newsletter({
        email: testEmail,
        preferences: {
          events: true,
          exhibitions: true,
          news: true,
          research: false
        }
      });
      
      await testSubscriber.save();
      console.log('✅ Test subscriber created');
    } else {
      console.log('✅ Test subscriber already exists');
    }

    console.log('🎉 Newsletter initialization completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Newsletter initialization failed:', error);
    process.exit(1);
  }
};

// Run initialization
initNewsletter();