import strategicPartnershipsModel from '../models/strategicPartnershipsModel.js';
import mongoose from 'mongoose';
import { uploadSingle, uploadFields, handleUploadError, getImagePath } from '../middleware/imageUpload.js';
import { deleteImage } from '../utils/imageUtils.js';

export const getStrategicPartnerships = async (req, res) => {
    try {
        const getStrategicPartnershipsData = await strategicPartnershipsModel.findOne({ status: 'active' }).sort({ _id: -1 });

        // Build absolute URL for images when possible
        const buildFullUrl = (maybePath) => {
            if (!maybePath) return null;
            if (typeof maybePath !== 'string') return null;
            if (maybePath.startsWith('http://') || maybePath.startsWith('https://')) return maybePath;
            if (maybePath.startsWith('/')) return `${req.protocol}://${req.get('host')}${maybePath}`;
            return maybePath;
        };

        let responseData = getStrategicPartnershipsData;
        if (getStrategicPartnershipsData && typeof getStrategicPartnershipsData.toObject === 'function') {
            const obj = getStrategicPartnershipsData.toObject();
            obj.heroImageUrl = buildFullUrl(obj.heroImage);
            if (obj.images && obj.images.length > 0) {
                obj.images = obj.images.map(img => ({
                    ...img,
                    fullUrl: buildFullUrl(img.url)
                }));
            }
            // Build full URLs for partner logos
            if (obj.partners && obj.partners.length > 0) {
                obj.partners = obj.partners.map(partner => ({
                    ...partner,
                    logoUrl: buildFullUrl(partner.logo)
                }));
            }
            responseData = obj;
        }

        res.status(200).json({
            success: true,
            data: responseData,
            message: 'Strategic partnerships data fetched successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch strategic partnerships data',
            error: error.message
        });
    }
};

export const postStrategicPartnerships = async (req, res) => {
    try {
        // Handle image uploads
        let images = [];
        let heroImagePath = null;
        
        if (req.files) {
            // Handle hero image
            if (Array.isArray(req.files.heroImage) && req.files.heroImage[0]) {
                const heroFile = req.files.heroImage[0];
                heroImagePath = getImagePath('strategic-partnerships', heroFile.filename);
            }
            
            // Handle multiple images
            if (Array.isArray(req.files.images) && req.files.images.length > 0) {
                images = req.files.images.map(file => ({
                    url: getImagePath('strategic-partnerships', file.filename),
                    filename: file.filename,
                    originalName: file.originalname,
                    size: file.size,
                    mimetype: file.mimetype
                }));
            }
            
            // Handle partner logos
            if (Array.isArray(req.files.partnerLogos) && req.files.partnerLogos.length > 0) {
                const partnerLogos = req.files.partnerLogos;
                const data = (req.body && typeof req.body === 'object' && !('data' in req.body))
                  ? req.body
                  : JSON.parse(req.body.data || '{}');
                
                // Update partners with logo paths
                if (data.partners && Array.isArray(data.partners)) {
                    data.partners = data.partners.map((partner, index) => {
                        if (partnerLogos[index]) {
                            return {
                                ...partner,
                                logo: getImagePath('strategic-partnerships', partnerLogos[index].filename)
                            };
                        }
                        return partner;
                    });
                }
            }
        }
        
        // Parse the JSON data
        const data = (req.body && typeof req.body === 'object' && !('data' in req.body))
          ? req.body
          : JSON.parse(req.body.data || '{}');

        const strategicPartnershipsDoc = new strategicPartnershipsModel({
            ...data,
            heroImage: heroImagePath,
            images: images.length > 0 ? images : undefined
        });

        await strategicPartnershipsDoc.save();
        res.status(201).json({
            success: true,
            message: 'Strategic partnerships has been added successfully',
            data: strategicPartnershipsDoc
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: 'Failed to add strategic partnerships',
            error: err.message
        });
    }
};

export const updateStrategicPartnerships = async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid strategic partnerships ID'
            });
        }
        
        // Get existing data to check for old images
        const existingData = await strategicPartnershipsModel.findById(id);
        if (!existingData) {
            return res.status(404).json({
                success: false,
                message: 'Strategic partnerships not found for update'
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
                heroImagePath = getImagePath('strategic-partnerships', heroFile.filename);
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
                    url: getImagePath('strategic-partnerships', file.filename),
                    filename: file.filename,
                    originalName: file.originalname,
                    size: file.size,
                    mimetype: file.mimetype
                }));
            }
            
            // Handle partner logos
            if (Array.isArray(req.files.partnerLogos) && req.files.partnerLogos.length > 0) {
                const partnerLogos = req.files.partnerLogos;
                const data = (req.body && typeof req.body === 'object' && !('data' in req.body))
                  ? req.body
                  : JSON.parse(req.body.data || '{}');
                
                // Delete old partner logos
                if (existingData.partners && existingData.partners.length > 0) {
                    existingData.partners.forEach(partner => {
                        if (partner.logo) deleteImage(partner.logo);
                    });
                }
                
                // Update partners with new logo paths
                if (data.partners && Array.isArray(data.partners)) {
                    data.partners = data.partners.map((partner, index) => {
                        if (partnerLogos[index]) {
                            return {
                                ...partner,
                                logo: getImagePath('strategic-partnerships', partnerLogos[index].filename)
                            };
                        }
                        return partner;
                    });
                }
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

        const updatedData = await strategicPartnershipsModel.findByIdAndUpdate(
            id, 
            updateData, 
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            data: updatedData,
            message: 'Strategic partnerships has been updated successfully'
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: 'Failed to update strategic partnerships',
            error: err.message
        });
    }
};

export const deleteStrategicPartnerships = async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid strategic partnerships ID'
            });
        }
        
        // Get existing data to delete associated images
        const existingData = await strategicPartnershipsModel.findById(id);
        if (!existingData) {
            return res.status(404).json({
                success: false,
                message: 'Strategic partnerships not found for deletion'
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
        
        // Delete partner logos if they exist
        if (existingData.partners && existingData.partners.length > 0) {
            existingData.partners.forEach(partner => {
                if (partner.logo) deleteImage(partner.logo);
            });
        }

        const deletedData = await strategicPartnershipsModel.findByIdAndDelete(id);

        res.status(200).json({
            success: true,
            data: deletedData,
            message: 'Strategic partnerships has been deleted successfully'
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete strategic partnerships',
            error: err.message
        });
    }
};

export const findStrategicPartnershipsOrSearch = async (req, res) => {
    try {
        const { param } = req.params;
        
        // First check if it's a valid MongoDB ObjectId
        if (mongoose.Types.ObjectId.isValid(param)) {
            const strategicPartnershipsById = await strategicPartnershipsModel.findById(param);
            if (strategicPartnershipsById) {
                return res.status(200).json({
                    success: true,
                    message: 'Strategic partnerships found by ID',
                    data: strategicPartnershipsById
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
                { 'partners.name.en': { $regex: searchRegex } },
                { 'partners.description.en': { $regex: searchRegex } },
                { 'partners.category': { $regex: searchRegex } },
                { 'status': { $regex: searchRegex } }
            ]
        };

        const searchResults = await strategicPartnershipsModel.find(searchQuery);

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
export const uploadStrategicPartnershipsImages = uploadFields([
    { name: 'heroImage', maxCount: 1 },
    { name: 'images', maxCount: 10 },
    { name: 'partnerLogos', maxCount: 50 }
], 'strategic-partnerships', true);

export const handleStrategicPartnershipsUploadError = handleUploadError;
