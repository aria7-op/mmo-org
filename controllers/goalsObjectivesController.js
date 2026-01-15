import goalsObjectivesModel from '../models/goalsObjectivesModel.js';
import mongoose from 'mongoose';
import { uploadSingle, uploadFields, handleUploadError, getImagePath } from '../middleware/imageUpload.js';
import { deleteImage } from '../utils/imageUtils.js';

export const getGoalsObjectives = async (req, res) => {
    try {
        const getGoalsObjectivesData = await goalsObjectivesModel.findOne({ status: 'active' }).sort({ _id: -1 });

        // Build absolute URL for images when possible
        const buildFullUrl = (maybePath) => {
            if (!maybePath) return null;
            if (typeof maybePath !== 'string') return null;
            if (maybePath.startsWith('http://') || maybePath.startsWith('https://')) return maybePath;
            if (maybePath.startsWith('/')) return `${req.protocol}://${req.get('host')}${maybePath}`;
            return maybePath;
        };

        let responseData = getGoalsObjectivesData;
        if (getGoalsObjectivesData && typeof getGoalsObjectivesData.toObject === 'function') {
            const obj = getGoalsObjectivesData.toObject();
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
            message: 'Goals & objectives data fetched successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch goals & objectives data',
            error: error.message
        });
    }
};

export const postGoalsObjectives = async (req, res) => {
    try {
        // Handle image uploads
        let images = [];
        let heroImagePath = null;
        
        if (req.files) {
            // Handle hero image
            if (Array.isArray(req.files.heroImage) && req.files.heroImage[0]) {
                const heroFile = req.files.heroImage[0];
                heroImagePath = getImagePath('goals-objectives', heroFile.filename);
            }
            
            // Handle multiple images
            if (Array.isArray(req.files.images) && req.files.images.length > 0) {
                images = req.files.images.map(file => ({
                    url: getImagePath('goals-objectives', file.filename),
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

        const goalsObjectivesDoc = new goalsObjectivesModel({
            ...data,
            heroImage: heroImagePath,
            images: images.length > 0 ? images : undefined
        });

        await goalsObjectivesDoc.save();
        res.status(201).json({
            success: true,
            message: 'Goals & objectives has been added successfully',
            data: goalsObjectivesDoc
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: 'Failed to add goals & objectives',
            error: err.message
        });
    }
};

export const updateGoalsObjectives = async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid goals & objectives ID'
            });
        }
        
        // Get existing data to check for old images
        const existingData = await goalsObjectivesModel.findById(id);
        if (!existingData) {
            return res.status(404).json({
                success: false,
                message: 'Goals & objectives not found for update'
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
                heroImagePath = getImagePath('goals-objectives', heroFile.filename);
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
                    url: getImagePath('goals-objectives', file.filename),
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

        const updatedData = await goalsObjectivesModel.findByIdAndUpdate(
            id, 
            updateData, 
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            data: updatedData,
            message: 'Goals & objectives has been updated successfully'
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: 'Failed to update goals & objectives',
            error: err.message
        });
    }
};

export const deleteGoalsObjectives = async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid goals & objectives ID'
            });
        }
        
        // Get existing data to delete associated images
        const existingData = await goalsObjectivesModel.findById(id);
        if (!existingData) {
            return res.status(404).json({
                success: false,
                message: 'Goals & objectives not found for deletion'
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

        const deletedData = await goalsObjectivesModel.findByIdAndDelete(id);

        res.status(200).json({
            success: true,
            data: deletedData,
            message: 'Goals & objectives has been deleted successfully'
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete goals & objectives',
            error: err.message
        });
    }
};

export const findGoalsObjectivesOrSearch = async (req, res) => {
    try {
        const { param } = req.params;
        
        // First check if it's a valid MongoDB ObjectId
        if (mongoose.Types.ObjectId.isValid(param)) {
            const goalsObjectivesById = await goalsObjectivesModel.findById(param);
            if (goalsObjectivesById) {
                return res.status(200).json({
                    success: true,
                    message: 'Goals & objectives found by ID',
                    data: goalsObjectivesById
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
                { 'introduction.en': { $regex: searchRegex } },
                { 'strategicGoals.title.en': { $regex: searchRegex } },
                { 'objectives.title.en': { $regex: searchRegex } },
                { 'status': { $regex: searchRegex } }
            ]
        };

        const searchResults = await goalsObjectivesModel.find(searchQuery);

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
export const uploadGoalsObjectivesImages = uploadFields([
    { name: 'heroImage', maxCount: 1 },
    { name: 'images', maxCount: 10 }
], 'goals-objectives', true);

export const handleGoalsObjectivesUploadError = handleUploadError;
