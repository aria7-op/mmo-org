import Stakeholder from '../models/stakeholderModel.js';
import { uploadSingle, optionalUploadSingle, handleUploadError, deleteImageFile, getImagePath } from '../middleware/imageUpload.js';
import path from 'path';
import fs from 'fs';

// Helper function to transform relative image URLs to full URLs
const makeAbsoluteUrl = (url) => {
    if (!url) return url;
    if (url.startsWith('http://') || url.startsWith('https://')) {
        return url;
    }
    const baseUrl = process.env.BACKEND_URL || 'https://backend.mmo.org.af';
    return url.startsWith('/') ? `${baseUrl}${url}` : `${baseUrl}/${url}`;
};

// Helper function to map frontend status values to backend enum values
const mapStatusToEnum = (status) => {
    if (!status) return 'Published';
    const statusLower = String(status).toLowerCase();
    const statusMap = {
        'active': 'Published',
        'published': 'Published',
        'draft': 'Draft',
        'archived': 'Archived'
    };
    if (['Draft', 'Published', 'Archived'].includes(status)) return status;
    return statusMap[statusLower] || 'Published';
};

// Transform stakeholder image URLs in response
const transformStakeholderLogo = (stakeholder) => {
    if (!stakeholder) return stakeholder;
    const transformed = stakeholder.toObject ? stakeholder.toObject({ virtuals: true }) : stakeholder;
    
    // Handle logo field - ensure it exists and transform URL if present
    if (transformed.logo) {
        if (transformed.logo.url) {
            transformed.logo.url = makeAbsoluteUrl(transformed.logo.url);
        }
    } else {
        // Ensure logo field exists even if null
        transformed.logo = null;
    }
    
    transformed.status = mapStatusToEnum(transformed.status);
    return transformed;
};

export const getStakeholders = async (req, res) => {
    try {
        const stakeholders = await Stakeholder.find().sort({ order: 1, createdAt: -1 });
        const transformed = stakeholders.map(transformStakeholderLogo);
        res.status(200).json({ success: true, data: transformed });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch stakeholders' });
    }
};

export const getStakeholder = async (req, res) => {
    try {
        const stakeholder = await Stakeholder.findById(req.params.id);
        if (!stakeholder) return res.status(404).json({ success: false, message: 'Stakeholder not found' });
        res.status(200).json({ success: true, data: transformStakeholderLogo(stakeholder) });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch stakeholder' });
    }
};

export const createStakeholder = async (req, res) => {
    try {
        const data = JSON.parse(req.body.data || '{}');
        
        // Handle logo upload using the centralized image upload system
        if (req.file) {
            data.logo = {
                url: getImagePath('stakeholders', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }
        
        data.status = mapStatusToEnum(data.status || req.body.status);
        const stakeholder = new Stakeholder(data);
        await stakeholder.save();
        
        res.status(201).json({ 
            success: true, 
            data: transformStakeholderLogo(stakeholder),
            message: 'Stakeholder created successfully'
        });
    } catch (error) {
        console.error('Error creating stakeholder:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to create stakeholder', 
            error: error.message 
        });
    }
};

export const updateStakeholder = async (req, res) => {
    try {
        console.log('📝 Update stakeholder request:', {
            id: req.params.id,
            hasFile: !!req.file,
            file: req.file ? {
                filename: req.file.filename,
                originalname: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            } : null,
            bodyData: req.body.data ? JSON.parse(req.body.data) : null
        });

        const data = JSON.parse(req.body.data || '{}');
        
        // Handle logo upload using the centralized image upload system
        if (req.file) {
            const existing = await Stakeholder.findById(req.params.id);
            if (existing && existing.logo && existing.logo.url) {
                console.log('🗑️ Deleting existing logo:', existing.logo.url);
                deleteImageFile(existing.logo.url);
            }
            data.logo = {
                url: getImagePath('stakeholders', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
            console.log('✅ New logo added:', data.logo);
        } else {
            console.log('ℹ️ No file uploaded in this request');
        }
        
        if (data.status) data.status = mapStatusToEnum(data.status);
        const stakeholder = await Stakeholder.findByIdAndUpdate(req.params.id, data, { new: true });
        
        if (!stakeholder) {
            return res.status(404).json({ success: false, message: 'Stakeholder not found' });
        }
        
        const transformedStakeholder = transformStakeholderLogo(stakeholder);
        console.log('📤 Response stakeholder:', {
            hasLogo: !!transformedStakeholder.logo,
            logo: transformedStakeholder.logo
        });
        
        res.status(200).json({ 
            success: true, 
            data: transformedStakeholder,
            message: 'Stakeholder updated successfully'
        });
    } catch (error) {
        console.error('Error updating stakeholder:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to update stakeholder', 
            error: error.message 
        });
    }
};

export const deleteStakeholder = async (req, res) => {
    try {
        const stakeholder = await Stakeholder.findById(req.params.id);
        if (!stakeholder) {
            return res.status(404).json({ success: false, message: 'Stakeholder not found' });
        }
        
        // Delete associated logo file
        if (stakeholder.logo && stakeholder.logo.url) {
            deleteImageFile(stakeholder.logo.url);
        }
        
        await Stakeholder.findByIdAndDelete(req.params.id);
        res.status(200).json({ 
            success: true, 
            message: 'Stakeholder deleted successfully' 
        });
    } catch (error) {
        console.error('Error deleting stakeholder:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to delete stakeholder' 
        });
    }
};

// Export the upload middleware using the centralized image upload system
export const uploadStakeholderLogo = optionalUploadSingle('logo', 'stakeholders');
export const handleStakeholderUploadError = handleUploadError;
