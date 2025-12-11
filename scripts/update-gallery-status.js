import mongoose from 'mongoose';
import galleryModel from '../models/galleryModel.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const updateGalleryStatus = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Find all gallery items without status field
        const galleryItems = await galleryModel.find({ status: { $exists: false } });
        console.log(`Found ${galleryItems.length} gallery items without status field`);

        if (galleryItems.length > 0) {
            // Update all items to have 'published' status by default
            const result = await galleryModel.updateMany(
                { status: { $exists: false } },
                { $set: { status: 'published' } }
            );
            
            console.log(`Updated ${result.modifiedCount} gallery items with default status`);
        }

        console.log('Gallery status update completed successfully');
    } catch (error) {
        console.error('Error updating gallery status:', error);
    } finally {
        // Close the connection
        await mongoose.connection.close();
        console.log('Database connection closed');
    }
};

// Run the update
updateGalleryStatus();








