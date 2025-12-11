// Simple script to update gallery items status
// Run this on the server: node scripts/update-gallery-status-simple.js

import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Define gallery schema (simplified)
const gallerySchema = new mongoose.Schema({
    title: {
        en: String,
        per: String,
        ps: String
    },
    description: {
        en: String,
        per: String,
        ps: String
    },
    status: {
        type: String,
        enum: ['published', 'draft', 'review', 'archived'],
        default: 'published'
    },
    // Add other fields as needed
}, { timestamps: true });

const Gallery = mongoose.model('gallery', gallerySchema);

const updateGalleryStatuses = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Find all gallery items without status field
        const itemsWithoutStatus = await Gallery.find({ status: { $exists: false } });
        console.log(`📊 Found ${itemsWithoutStatus.length} gallery items without status field`);

        if (itemsWithoutStatus.length === 0) {
            console.log('✅ All gallery items already have status field');
            return;
        }

        // Update all items to have 'published' status by default
        const result = await Gallery.updateMany(
            { status: { $exists: false } },
            { $set: { status: 'published' } }
        );
        
        console.log(`🎉 Successfully updated ${result.modifiedCount} gallery items with default status`);
        
        // Verify the update
        const remainingItems = await Gallery.find({ status: { $exists: false } });
        console.log(`✅ Verification: ${remainingItems.length} items still without status field`);

    } catch (error) {
        console.error('❌ Error updating gallery statuses:', error);
    } finally {
        // Close the connection
        await mongoose.connection.close();
        console.log('🔌 Database connection closed');
    }
};

// Run the update
updateGalleryStatuses();








