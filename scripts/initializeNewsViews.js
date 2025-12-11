import mongoose from 'mongoose';
import newsModel from '../models/newsModel.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const initializeNewsViews = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/museumdb');
    console.log('Connected to MongoDB');

    // Update all news items that don't have views or likes fields
    const result = await newsModel.updateMany(
      {
        $or: [
          { views: { $exists: false } },
          { likes: { $exists: false } }
        ]
      },
      {
        $set: {
          views: 0,
          likes: 0
        }
      }
    );

    console.log(`Updated ${result.modifiedCount} news items with views and likes fields`);

    // Verify the update
    const newsItems = await newsModel.find({});
    console.log('Sample news items after update:');
    newsItems.slice(0, 3).forEach(item => {
      console.log(`ID: ${item._id}, Title: ${item.title?.en || item.title}, Views: ${item.views}, Likes: ${item.likes}`);
    });

  } catch (error) {
    console.error('Error initializing news views:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

// Run the script
initializeNewsViews();