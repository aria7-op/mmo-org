import pageContentModel from '../models/pageContentModel.js';
import mongoose from 'mongoose';
import { uploadSingle, uploadFields, handleUploadError, getImagePath } from '../middleware/imageUpload.js';
import { deleteImage } from '../utils/imageUtils.js';
import { findContentBySlug, getLocalizedText, createSlug } from '../utils/slugUtils.js';

export const getAllPageContent = async (req, res) => {
    try {
        const { pageType, status, featured } = req.query;
        let query = {};
        
        if (pageType) query.pageType = pageType;
        if (status) query.status = status;
        if (featured !== undefined) query.featured = featured === 'true';
        
        const pages = await pageContentModel.find(query)
            .sort({ order: 1, createdAt: -1 });
        
        res.status(200).json({
            success: true,
            data: pages,
            message: 'Page content fetched successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch page content',
            error: error.message
        });
    }
};

export const getPageContentBySlug = async (req, res) => {
    try {
        const { slug } = req.params;
        
        const pageContent = await pageContentModel.findOne({ 
            slug: slug, 
            status: 'active' 
        });
        
        if (!pageContent) {
            return res.status(404).json({
                success: false,
                message: 'Page content not found'
            });
        }
        
        res.status(200).json({
            success: true,
            data: pageContent,
            message: 'Page content fetched successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch page content',
            error: error.message
        });
    }
};

export const getPageContentById = async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid page content ID'
            });
        }
        
        const pageContent = await pageContentModel.findById(id);
        
        if (!pageContent) {
            return res.status(404).json({
                success: false,
                message: 'Page content not found'
            });
        }
        
        res.status(200).json({
            success: true,
            data: pageContent,
            message: 'Page content fetched successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch page content',
            error: error.message
        });
    }
};

export const createPageContent = async (req, res) => {
    try {
        // Handle image uploads
        let images = [];
        let heroImagePath = null;
        
        if (req.files) {
            // Handle hero image
            if (Array.isArray(req.files.heroImage) && req.files.heroImage[0]) {
                const heroFile = req.files.heroImage[0];
                heroImagePath = getImagePath('pages', heroFile.filename);
            }
            
            // Handle multiple images
            if (Array.isArray(req.files.images) && req.files.images.length > 0) {
                images = req.files.images.map(file => ({
                    url: getImagePath('pages', file.filename),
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
        
        // Generate slug if not provided
        let slug = data.slug;
        if (!slug && data.title && data.title.en) {
            slug = createSlug(data.title.en);
        }
        
        // Check if slug already exists
        if (slug) {
            const existingPage = await pageContentModel.findOne({ slug });
            if (existingPage) {
                return res.status(400).json({
                    success: false,
                    message: 'A page with this slug already exists'
                });
            }
        }
        
        const pageContent = new pageContentModel({
            ...data,
            slug: slug,
            heroImage: heroImagePath,
            images: images.length > 0 ? images : undefined
        });
        
        await pageContent.save();
        
        res.status(201).json({
            success: true,
            data: pageContent,
            message: 'Page content created successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to create page content',
            error: error.message
        });
    }
};

export const updatePageContent = async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid page content ID'
            });
        }
        
        // Get existing data to check for old images
        const existingPage = await pageContentModel.findById(id);
        if (!existingPage) {
            return res.status(404).json({
                success: false,
                message: 'Page content not found'
            });
        }
        
        // Handle image uploads
        let images = existingPage.images || [];
        let heroImagePath = existingPage.heroImage;
        
        if (req.files) {
            // Handle hero image replacement
            if (Array.isArray(req.files.heroImage) && req.files.heroImage[0]) {
                const heroFile = req.files.heroImage[0];
                if (heroImagePath) {
                    deleteImage(heroImagePath);
                }
                heroImagePath = getImagePath('pages', heroFile.filename);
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
                    url: getImagePath('pages', file.filename),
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
        
        // Generate slug if title changed and slug not provided
        let slug = data.slug || existingPage.slug;
        if (!slug && data.title && data.title.en && data.title.en !== existingPage.title.en) {
            slug = createSlug(data.title.en);
        }
        
        // Check if new slug conflicts with other pages
        if (slug && slug !== existingPage.slug) {
            const existingPageWithSlug = await pageContentModel.findOne({ 
                slug, 
                _id: { $ne: id } 
            });
            if (existingPageWithSlug) {
                return res.status(400).json({
                    success: false,
                    message: 'A page with this slug already exists'
                });
            }
        }
        
        const updateData = {
            ...data,
            slug: slug,
            heroImage: heroImagePath,
            images: images
        };
        
        const updatedPage = await pageContentModel.findByIdAndUpdate(
            id, 
            updateData, 
            { new: true, runValidators: true }
        );
        
        res.status(200).json({
            success: true,
            data: updatedPage,
            message: 'Page content updated successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update page content',
            error: error.message
        });
    }
};

export const deletePageContent = async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid page content ID'
            });
        }
        
        // Get existing data to delete associated images
        const existingPage = await pageContentModel.findById(id);
        if (!existingPage) {
            return res.status(404).json({
                success: false,
                message: 'Page content not found'
            });
        }
        
        // Delete hero image if it exists
        if (existingPage.heroImage) {
            deleteImage(existingPage.heroImage);
        }
        
        // Delete multiple images if they exist
        if (existingPage.images && existingPage.images.length > 0) {
            existingPage.images.forEach(img => {
                if (img.url) deleteImage(img.url);
            });
        }
        
        const deletedPage = await pageContentModel.findByIdAndDelete(id);
        
        res.status(200).json({
            success: true,
            data: deletedPage,
            message: 'Page content deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete page content',
            error: error.message
        });
    }
};

export const searchPageContent = async (req, res) => {
    try {
        const { query, pageType } = req.query;
        
        if (!query) {
            return res.status(400).json({
                success: false,
                message: 'Search query is required'
            });
        }
        
        let searchQuery = {
            status: 'active'
        };
        
        if (pageType) {
            searchQuery.pageType = pageType;
        }
        
        const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const searchRegex = new RegExp(escapedQuery, 'i');
        
        searchQuery.$or = [
            { 'title.en': { $regex: searchRegex } },
            { 'title.per': { $regex: searchRegex } },
            { 'title.ps': { $regex: searchRegex } },
            { 'subtitle.en': { $regex: searchRegex } },
            { 'subtitle.per': { $regex: searchRegex } },
            { 'subtitle.ps': { $regex: searchRegex } },
            { 'content.en': { $regex: searchRegex } },
            { 'content.per': { $regex: searchRegex } },
            { 'content.ps': { $regex: searchRegex } },
            { 'sections.title.en': { $regex: searchRegex } },
            { 'sections.content.en': { $regex: searchRegex } }
        ];
        
        const searchResults = await pageContentModel.find(searchQuery)
            .sort({ order: 1, createdAt: -1 });
        
        res.status(200).json({
            success: true,
            data: searchResults,
            count: searchResults.length,
            message: `Search results for "${query}"`
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to search page content',
            error: error.message
        });
    }
};

// Export upload middleware for this controller
export const uploadPageImages = uploadFields([
    { name: 'heroImage', maxCount: 1 },
    { name: 'images', maxCount: 10 }
], 'pages', true);

export const handlePageUploadError = handleUploadError;
