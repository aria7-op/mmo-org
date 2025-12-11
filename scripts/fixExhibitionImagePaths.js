import mongoose from 'mongoose';
import exhibitionModel from '../models/exhibitionModel.js';
import connectDB from '../config/database.js';
import fs from 'fs';
import path from 'path';

const BASE_URL = 'https://31.97.70.79:2024';

const fixExhibitionImagePaths = async () => {
    try {
        await connectDB();
        
        console.log('🔍 Finding exhibitions with image data...');
        
        // Get all exhibitions that have image data
        const exhibitions = await exhibitionModel.find({
            $or: [
                { image: { $exists: true, $ne: null } },
                { images: { $exists: true, $ne: null, $ne: [] } }
            ]
        });
        
        console.log(`📊 Found ${exhibitions.length} exhibitions with image data`);
        
        let fixedCount = 0;
        
        for (const exhibition of exhibitions) {
            let needsUpdate = false;
            const updateData = {};
            
            // Fix single image
            if (exhibition.image && exhibition.image.url) {
                const currentPath = exhibition.image.url;
                const filename = exhibition.image.filename;
                
                if (filename) {
                    // First try to find the actual file path
                    const actualPath = findActualImagePath('exhibitions', filename);
                    let newUrl;
                    
                    if (actualPath) {
                        // Use the actual file path with base URL
                        newUrl = `${BASE_URL}${actualPath}`;
                    } else {
                        // If file not found, try to construct the correct path
                        const constructedPath = constructImagePath('exhibitions', filename);
                        newUrl = constructedPath ? `${BASE_URL}${constructedPath}` : currentPath;
                    }
                    
                    if (newUrl !== currentPath) {
                        console.log(`🔄 Fixing image URL: ${currentPath} -> ${newUrl}`);
                        updateData.image = {
                            ...exhibition.image.toObject(),
                            url: newUrl
                        };
                        needsUpdate = true;
                    }
                }
            }
            
            // Fix multiple images
            if (exhibition.images && exhibition.images.length > 0) {
                const fixedImages = exhibition.images.map(img => {
                    if (img.url && img.filename) {
                        // First try to find the actual file path
                        const actualPath = findActualImagePath('exhibitions', img.filename);
                        let newUrl;
                        
                        if (actualPath) {
                            // Use the actual file path with base URL
                            newUrl = `${BASE_URL}${actualPath}`;
                        } else {
                            // If file not found, try to construct the correct path
                            const constructedPath = constructImagePath('exhibitions', img.filename);
                            newUrl = constructedPath ? `${BASE_URL}${constructedPath}` : img.url;
                        }
                        
                        if (newUrl !== img.url) {
                            console.log(`🔄 Fixing image URL: ${img.url} -> ${newUrl}`);
                            return {
                                ...img.toObject(),
                                url: newUrl
                            };
                        }
                    }
                    return img;
                });
                
                if (JSON.stringify(fixedImages) !== JSON.stringify(exhibition.images)) {
                    updateData.images = fixedImages;
                    needsUpdate = true;
                }
            }
            
            // Update the exhibition if needed
            if (needsUpdate) {
                await exhibitionModel.findByIdAndUpdate(exhibition._id, updateData);
                fixedCount++;
                console.log(`✅ Fixed exhibition: ${exhibition.title}`);
            }
        }
        
        console.log(`🎉 Fixed ${fixedCount} exhibitions`);
        
    } catch (error) {
        console.error('❌ Error fixing exhibition image paths:', error);
    } finally {
        mongoose.connection.close();
    }
};

// Function to find the actual image path
const findActualImagePath = (collectionName, filename) => {
    const baseDir = path.join(process.cwd(), 'includes', 'images', collectionName);
    
    if (fs.existsSync(baseDir)) {
        // Look through all year directories
        const yearDirs = fs.readdirSync(baseDir).filter(item => 
            fs.statSync(path.join(baseDir, item)).isDirectory() && /^\d{4}$/.test(item)
        );
        
        for (const year of yearDirs) {
            const yearDir = path.join(baseDir, year);
            const monthDirs = fs.readdirSync(yearDir).filter(item => 
                fs.statSync(path.join(yearDir, item)).isDirectory() && /^\d{2}$/.test(item)
            );
            
            for (const month of monthDirs) {
                const monthDir = path.join(yearDir, month);
                const filePath = path.join(monthDir, filename);
                
                if (fs.existsSync(filePath)) {
                    return `/includes/images/${collectionName}/${year}/${month}/${filename}`;
                }
            }
        }
    }
    
    return null;
};

// Function to construct image path based on filename timestamp
const constructImagePath = (collectionName, filename) => {
    // Extract timestamp from filename (format: name_timestamp_random.ext)
    const timestampMatch = filename.match(/_(\d{13})_/);
    if (timestampMatch) {
        const timestamp = parseInt(timestampMatch[1]);
        const date = new Date(timestamp);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        
        return `/includes/images/${collectionName}/${year}/${month}/${filename}`;
    }
    
    // If no timestamp found, try current date
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    
    return `/includes/images/${collectionName}/${year}/${month}/${filename}`;
};

// Run the script
fixExhibitionImagePaths();