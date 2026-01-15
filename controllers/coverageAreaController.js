import coverageAreaModel from '../models/coverageAreaModel.js';
import mongoose from 'mongoose';
import { uploadSingle, uploadFields, handleUploadError, getImagePath } from '../middleware/imageUpload.js';
import { deleteImage } from '../utils/imageUtils.js';

export const getCoverageArea = async (req, res) => {
    try {
        const getCoverageAreaData = await coverageAreaModel.findOne({ status: 'active' }).sort({ _id: -1 });

        // Build absolute URL for images when possible
        const buildFullUrl = (maybePath) => {
            if (!maybePath) return null;
            if (typeof maybePath !== 'string') return null;
            if (maybePath.startsWith('http://') || maybePath.startsWith('https://')) return maybePath;
            if (maybePath.startsWith('/')) return `${req.protocol}://${req.get('host')}${maybePath}`;
            return maybePath;
        };

        let responseData = getCoverageAreaData;
        if (getCoverageAreaData && typeof getCoverageAreaData.toObject === 'function') {
            const obj = getCoverageAreaData.toObject();
            obj.heroImageUrl = buildFullUrl(obj.heroImage);
            obj.mapImageUrl = buildFullUrl(obj.mapImage);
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
            message: 'Coverage area data fetched successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch coverage area data',
            error: error.message
        });
    }
};

export const postCoverageArea = async (req, res) => {
    try {
        // Handle image uploads
        let images = [];
        let heroImagePath = null;
        let mapImagePath = null;
        
        if (req.files) {
            // Handle hero image
            if (Array.isArray(req.files.heroImage) && req.files.heroImage[0]) {
                const heroFile = req.files.heroImage[0];
                heroImagePath = getImagePath('coverage-area', heroFile.filename);
            }
            
            // Handle map image
            if (Array.isArray(req.files.mapImage) && req.files.mapImage[0]) {
                const mapFile = req.files.mapImage[0];
                mapImagePath = getImagePath('coverage-area', mapFile.filename);
            }
            
            // Handle multiple images
            if (Array.isArray(req.files.images) && req.files.images.length > 0) {
                images = req.files.images.map(file => ({
                    url: getImagePath('coverage-area', file.filename),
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

        const coverageAreaDoc = new coverageAreaModel({
            ...data,
            heroImage: heroImagePath,
            mapImage: mapImagePath,
            images: images.length > 0 ? images : undefined
        });

        await coverageAreaDoc.save();
        res.status(201).json({
            success: true,
            message: 'Coverage area has been added successfully',
            data: coverageAreaDoc
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: 'Failed to add coverage area',
            error: err.message
        });
    }
};

export const updateCoverageArea = async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid coverage area ID'
            });
        }
        
        // Get existing data to check for old images
        const existingData = await coverageAreaModel.findById(id);
        if (!existingData) {
            return res.status(404).json({
                success: false,
                message: 'Coverage area not found for update'
            });
        }

        // Handle image uploads
        let images = existingData.images || [];
        let heroImagePath = existingData.heroImage;
        let mapImagePath = existingData.mapImage;
        
        if (req.files) {
            // Handle hero image replacement
            if (Array.isArray(req.files.heroImage) && req.files.heroImage[0]) {
                const heroFile = req.files.heroImage[0];
                if (heroImagePath) {
                    deleteImage(heroImagePath);
                }
                heroImagePath = getImagePath('coverage-area', heroFile.filename);
            }
            
            // Handle map image replacement
            if (Array.isArray(req.files.mapImage) && req.files.mapImage[0]) {
                const mapFile = req.files.mapImage[0];
                if (mapImagePath) {
                    deleteImage(mapImagePath);
                }
                mapImagePath = getImagePath('coverage-area', mapFile.filename);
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
                    url: getImagePath('coverage-area', file.filename),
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
            mapImage: mapImagePath,
            images: images
        };

        const updatedData = await coverageAreaModel.findByIdAndUpdate(
            id, 
            updateData, 
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            data: updatedData,
            message: 'Coverage area has been updated successfully'
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: 'Failed to update coverage area',
            error: err.message
        });
    }
};

export const deleteCoverageArea = async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid coverage area ID'
            });
        }
        
        // Get existing data to delete associated images
        const existingData = await coverageAreaModel.findById(id);
        if (!existingData) {
            return res.status(404).json({
                success: false,
                message: 'Coverage area not found for deletion'
            });
        }

        // Delete hero image if it exists
        if (existingData.heroImage) {
            deleteImage(existingData.heroImage);
        }
        
        // Delete map image if it exists
        if (existingData.mapImage) {
            deleteImage(existingData.mapImage);
        }
        
        // Delete multiple images if they exist
        if (existingData.images && existingData.images.length > 0) {
            existingData.images.forEach(img => {
                if (img.url) deleteImage(img.url);
            });
        }

        const deletedData = await coverageAreaModel.findByIdAndDelete(id);

        res.status(200).json({
            success: true,
            data: deletedData,
            message: 'Coverage area has been deleted successfully'
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete coverage area',
            error: err.message
        });
    }
};

export const findCoverageAreaOrSearch = async (req, res) => {
    try {
        const { param } = req.params;
        
        // First check if it's a valid MongoDB ObjectId
        if (mongoose.Types.ObjectId.isValid(param)) {
            const coverageAreaById = await coverageAreaModel.findById(param);
            if (coverageAreaById) {
                return res.status(200).json({
                    success: true,
                    message: 'Coverage area found by ID',
                    data: coverageAreaById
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
                { 'provinces.name.en': { $regex: searchRegex } },
                { 'provinces.capital.en': { $regex: searchRegex } },
                { 'status': { $regex: searchRegex } }
            ]
        };

        const searchResults = await coverageAreaModel.find(searchQuery);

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
export const uploadCoverageAreaImages = uploadFields([
    { name: 'heroImage', maxCount: 1 },
    { name: 'mapImage', maxCount: 1 },
    { name: 'images', maxCount: 10 }
], 'coverage-area', true);

export const handleCoverageAreaUploadError = handleUploadError;
