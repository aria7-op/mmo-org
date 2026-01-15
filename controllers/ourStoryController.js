import ourStoryModel from '../models/ourStoryModel.js';
import mongoose from 'mongoose';
import { uploadSingle, uploadFields, handleUploadError, getImagePath } from '../middleware/imageUpload.js';
import { deleteImage } from '../utils/imageUtils.js';

export const getOurStory = async (req, res) => {
    try {
        const getOurStoryData = await ourStoryModel.findOne({ status: 'active' }).sort({ _id: -1 });

        // Build absolute URL for images when possible
        const buildFullUrl = (maybePath) => {
            if (!maybePath) return null;
            if (typeof maybePath !== 'string') return null;
            if (maybePath.startsWith('http://') || maybePath.startsWith('https://')) return maybePath;
            if (maybePath.startsWith('/')) return `${req.protocol}://${req.get('host')}${maybePath}`;
            return maybePath;
        };

        let responseData = getOurStoryData;
        if (getOurStoryData && typeof getOurStoryData.toObject === 'function') {
            const obj = getOurStoryData.toObject();
            obj.heroImageUrl = buildFullUrl(obj.heroImage);
            if (obj.images && obj.images.length > 0) {
                obj.images = obj.images.map(img => ({
                    ...img,
                    fullUrl: buildFullUrl(img.url)
                }));
            }
            responseData = obj;
        }

        res.status(200).json({
            success: true,
            data: responseData,
            message: 'Our story data fetched successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch our story data',
            error: error.message
        });
    }
};

export const postOurStory = async (req, res) => {
    try {
        // Handle image uploads
        let images = [];
        let heroImagePath = null;
        
        if (req.files) {
            // Handle hero image
            if (Array.isArray(req.files.heroImage) && req.files.heroImage[0]) {
                const heroFile = req.files.heroImage[0];
                heroImagePath = getImagePath('our-story', heroFile.filename);
            }
            
            // Handle multiple images
            if (Array.isArray(req.files.images) && req.files.images.length > 0) {
                images = req.files.images.map(file => ({
                    url: getImagePath('our-story', file.filename),
                    filename: file.filename,
                    originalName: file.originalname,
                    size: file.size,
                    mimetype: file.mimetype
                }));
            }
        }
        
        // Parse the JSON data
        const data = (req.body && typeof req.body === 'object' && !('data' in req.body))
          ? req.body
          : JSON.parse(req.body.data || '{}');

        const ourStoryDoc = new ourStoryModel({
            ...data,
            heroImage: heroImagePath,
            images: images.length > 0 ? images : undefined
        });

        await ourStoryDoc.save();
        res.status(201).json({
            success: true,
            message: 'Our story has been added successfully',
            data: ourStoryDoc
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: 'Failed to add our story',
            error: err.message
        });
    }
};

export const updateOurStory = async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid our story ID'
            });
        }
        
        // Get existing data to check for old images
        const existingData = await ourStoryModel.findById(id);
        if (!existingData) {
            return res.status(404).json({
                success: false,
                message: 'Our story not found for update'
            });
        }

        // Handle image uploads
        let images = existingData.images || [];
        let heroImagePath = existingData.heroImage;
        
        if (req.files) {
            // Handle hero image replacement
            if (Array.isArray(req.files.heroImage) && req.files.heroImage[0]) {
                const heroFile = req.files.heroImage[0];
                if (heroImagePath) {
                    deleteImage(heroImagePath);
                }
                heroImagePath = getImagePath('our-story', heroFile.filename);
            }
            
            // Handle multiple images
            if (Array.isArray(req.files.images) && req.files.images.length > 0) {
                // Delete old images if they exist
                if (images.length > 0) {
                    images.forEach(img => {
                        if (img.url) deleteImage(img.url);
                    });
                }
                
                images = req.files.images.map(file => ({
                    url: getImagePath('our-story', file.filename),
                    filename: file.filename,
                    originalName: file.originalname,
                    size: file.size,
                    mimetype: file.mimetype
                }));
            }
        }
        
        // Parse the JSON data
        const data = (req.body && typeof req.body === 'object' && !('data' in req.body))
          ? req.body
          : JSON.parse(req.body.data || '{}');
        
        const updateData = {
            ...data,
            heroImage: heroImagePath,
            images: images
        };

        const updatedData = await ourStoryModel.findByIdAndUpdate(
            id, 
            updateData, 
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            data: updatedData,
            message: 'Our story has been updated successfully'
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: 'Failed to update our story',
            error: err.message
        });
    }
};

export const deleteOurStory = async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid our story ID'
            });
        }
        
        // Get existing data to delete associated images
        const existingData = await ourStoryModel.findById(id);
        if (!existingData) {
            return res.status(404).json({
                success: false,
                message: 'Our story not found for deletion'
            });
        }

        // Delete hero image if it exists
        if (existingData.heroImage) {
            deleteImage(existingData.heroImage);
        }
        
        // Delete multiple images if they exist
        if (existingData.images && existingData.images.length > 0) {
            existingData.images.forEach(img => {
                if (img.url) deleteImage(img.url);
            });
        }

        const deletedData = await ourStoryModel.findByIdAndDelete(id);

        res.status(200).json({
            success: true,
            data: deletedData,
            message: 'Our story has been deleted successfully'
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete our story',
            error: err.message
        });
    }
};

export const findOurStoryOrSearch = async (req, res) => {
    try {
        const { param } = req.params;
        
        // First check if it's a valid MongoDB ObjectId
        if (mongoose.Types.ObjectId.isValid(param)) {
            const ourStoryById = await ourStoryModel.findById(param);
            if (ourStoryById) {
                return res.status(200).json({
                    success: true,
                    message: 'Our story found by ID',
                    data: ourStoryById
                });
            }
        }

        // Text search
        const escapedParam = param.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const searchRegex = new RegExp(escapedParam, 'i');

        const searchQuery = {
            $or: [
                { 'title.en': { $regex: searchRegex } },
                { 'title.per': { $regex: searchRegex } },
                { 'title.ps': { $regex: searchRegex } },
                { 'subtitle.en': { $regex: searchRegex } },
                { 'story.en': { $regex: searchRegex } },
                { 'mission.en': { $regex: searchRegex } },
                { 'vision.en': { $regex: searchRegex } },
                { 'status': { $regex: searchRegex } }
            ]
        };

        const searchResults = await ourStoryModel.find(searchQuery);

        if (searchResults.length === 0) {
            return res.status(404).json({
                success: false,
                message: `No results found for "${param}"`,
            });
        }

        res.status(200).json({
            success: true,
            message: `Search results for "${param}"`,
            count: searchResults.length,
            data: searchResults,
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: 'An error occurred during the request',
            error: err.message,
        });
    }
};

// Export upload middleware for this controller
export const uploadOurStoryImages = uploadFields([
    { name: 'heroImage', maxCount: 1 },
    { name: 'images', maxCount: 10 }
], 'our-story', true);

export const handleOurStoryUploadError = handleUploadError;
