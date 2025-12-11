import pageSettingsModel from "../models/pageSettingsModel.js";
import mongoose from "mongoose";
import { uploadSingle, uploadMultiple, handleUploadError, getImagePath } from '../middleware/imageUpload.js';
import { deleteImage } from '../utils/imageUtils.js';

// Base URL for the museum website
const BASE_URL = process.env.FRONTEND_URL || 'https://museum.khwanzay.school';

// Helper function to convert relative URLs to absolute URLs
const makeAbsoluteUrl = (url) => {
    if (!url) return null;
    
    // If already absolute URL, return as is
    if (url.startsWith('http://') || url.startsWith('https://')) {
        return url;
    }
    
    // If relative URL, prepend base URL
    if (url.startsWith('/')) {
        return `${BASE_URL}${url}`;
    }
    
    return `${BASE_URL}/${url}`;
};

// Helper function to clean and extract valid image URLs (removes base64 data)
const getValidImageUrl = (heroImagesArray) => {
    if (!heroImagesArray || heroImagesArray.length === 0) return null;
    
    const firstImage = heroImagesArray[0];
    let imageUrl = null;
    
    // Extract URL from object or string
    if (typeof firstImage === 'string') {
        imageUrl = firstImage;
    } else if (firstImage && typeof firstImage === 'object' && firstImage.url) {
        imageUrl = firstImage.url;
    }
    
    // Filter out base64 data - only return valid URLs
    if (imageUrl && imageUrl.startsWith('data:image')) {
        return null; // Reject base64
    }
    
    // Convert to absolute URL
    return makeAbsoluteUrl(imageUrl);
};

// Helper function to clean heroImages array (removes base64 data and converts to absolute URLs)
const cleanHeroImages = (heroImagesArray) => {
    if (!heroImagesArray) return [];
    
    return heroImagesArray
        .filter(img => {
            const url = typeof img === 'string' ? img : img?.url;
            return url && !url.startsWith('data:image');
        })
        .map(img => {
            if (typeof img === 'string') {
                return makeAbsoluteUrl(img);
            } else if (img && typeof img === 'object' && img.url) {
                return {
                    ...img,
                    url: makeAbsoluteUrl(img.url)
                };
            }
            return img;
        });
};

// Get all page settings
export const getAllPageSettings = async (req, res) => {
    try {
        const pageSettings = await pageSettingsModel.find({});
        res.status(200).json({
            success: true,
            data: pageSettings,
            details: {
                totalPages: pageSettings.length,
                activePages: pageSettings.filter(page => page.isActive).length,
                pagesWithHeroImages: pageSettings.filter(page => page.heroImages && page.heroImages.length > 0).length,
                pagesWithTitles: pageSettings.filter(page => !!(page.title?.en || page.title?.per || page.title?.ps)).length,
                pagesWithDescriptions: pageSettings.filter(page => !!(page.description?.en || page.description?.per || page.description?.ps)).length,
                completionStats: {
                    fullyConfigured: pageSettings.filter(page => 
                        (page.heroImages && page.heroImages.length > 0) && 
                        !!(page.title?.en || page.title?.per || page.title?.ps) && 
                        !!(page.description?.en || page.description?.per || page.description?.ps)
                    ).length,
                    partiallyConfigured: pageSettings.filter(page => 
                        ((page.heroImages && page.heroImages.length > 0) || !!(page.title?.en || page.title?.per || page.title?.ps) || !!(page.description?.en || page.description?.per || page.description?.ps)) &&
                        !((page.heroImages && page.heroImages.length > 0) && !!(page.title?.en || page.title?.per || page.title?.ps) && !!(page.description?.en || page.description?.per || page.description?.ps))
                    ).length,
                    notConfigured: pageSettings.filter(page => 
                        (!page.heroImages || page.heroImages.length === 0) && 
                        !(page.title?.en || page.title?.per || page.title?.ps) && 
                        !(page.description?.en || page.description?.per || page.description?.ps)
                    ).length
                }
            },
            message: 'Page settings fetched successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch page settings',
            error: error.message
        });
    }
};

// Get page settings by page name
export const getPageSettingsByName = async (req, res) => {
    try {
        const { pageName } = req.params;
        const pageSettings = await pageSettingsModel.findOne({ pageName });
        
        if (!pageSettings) {
            return res.status(404).json({
                success: false,
                message: 'Page settings not found'
            });
        }
        
        // Clean hero images to remove any base64 data
        const cleanedHeroImages = cleanHeroImages(pageSettings.heroImages);
        const heroImageUrl = getValidImageUrl(cleanedHeroImages);
        
        // Clean body image
        let cleanedBodyImage = null;
        if (pageSettings.bodyImage) {
            if (typeof pageSettings.bodyImage === 'string') {
                cleanedBodyImage = makeAbsoluteUrl(pageSettings.bodyImage);
            } else if (pageSettings.bodyImage && typeof pageSettings.bodyImage === 'object' && pageSettings.bodyImage.url) {
                cleanedBodyImage = {
                    ...pageSettings.bodyImage,
                    url: makeAbsoluteUrl(pageSettings.bodyImage.url)
                };
            }
        }
        
        res.status(200).json({
            success: true,
            data: {
                _id: pageSettings._id,
                pageName: pageSettings.pageName,
                heroImages: cleanedHeroImages,
                heroImage: heroImageUrl,
                bodyImage: cleanedBodyImage,
                title: pageSettings.title,
                description: pageSettings.description,
                isActive: pageSettings.isActive,
                createdAt: pageSettings.createdAt,
                updatedAt: pageSettings.updatedAt
            },
            details: {
                pageName: pageSettings.pageName,
                isActive: pageSettings.isActive,
                hasHeroImages: !!(cleanedHeroImages && cleanedHeroImages.length > 0),
                heroImagesCount: cleanedHeroImages ? cleanedHeroImages.length : 0,
                heroImagesUrls: cleanedHeroImages ? cleanedHeroImages.map(img => typeof img === 'string' ? img : img.url) : [],
                hasBodyImage: !!cleanedBodyImage,
                hasTitle: !!(pageSettings.title?.en || pageSettings.title?.per || pageSettings.title?.ps),
                hasDescription: !!(pageSettings.description?.en || pageSettings.description?.per || pageSettings.description?.ps),
                title: pageSettings.title || { en: '', per: '', ps: '' },
                description: pageSettings.description || { en: '', per: '', ps: '' },
                createdAt: pageSettings.createdAt,
                lastUpdated: pageSettings.updatedAt,
                totalFields: {
                    heroImages: !!(cleanedHeroImages && cleanedHeroImages.length > 0),
                    bodyImage: !!cleanedBodyImage,
                    titleEn: !!pageSettings.title?.en,
                    titlePer: !!pageSettings.title?.per,
                    titlePs: !!pageSettings.title?.ps,
                    descriptionEn: !!pageSettings.description?.en,
                    descriptionPer: !!pageSettings.description?.per,
                    descriptionPs: !!pageSettings.description?.ps
                }
            },
            message: 'Page settings fetched successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch page settings',
            error: error.message
        });
    }
};

// Create or update page settings
export const createOrUpdatePageSettings = async (req, res) => {
    try {
        // Get existing data first to check for old images
        const existingData = await pageSettingsModel.findOne({ pageName: req.body.pageName });
        
        // Handle multiple image uploads
        let heroImagesData = [];
        
        if (req.files && Array.isArray(req.files)) {
            // Delete old images if they exist
            if (existingData && existingData.heroImages && existingData.heroImages.length > 0) {
                existingData.heroImages.forEach(img => {
                    if (img.url) {
                        deleteImage(img.url);
                    }
                });
            }
            
            heroImagesData = req.files.map((file, index) => {
                // Try to get corresponding metadata from request body
                const metadata = pageData.imageMetadata && pageData.imageMetadata[index] ? pageData.imageMetadata[index] : {};
                
                return {
                    url: getImagePath('page_settings', file.filename),
                    filename: file.filename,
                    originalName: file.originalname,
                    size: file.size,
                    mimetype: file.mimetype,
                    // Include per-image title and description if provided
                    title: metadata.title || { en: '', per: '', ps: '' },
                    description: metadata.description || { en: '', per: '', ps: '' }
                };
            });
        } else if (req.file) {
            // Handle single file upload for backward compatibility
            if (existingData && existingData.heroImages && existingData.heroImages.length > 0) {
                existingData.heroImages.forEach(img => {
                    if (img.url) {
                        deleteImage(img.url);
                    }
                });
            }
            
            const metadata = pageData.imageMetadata && pageData.imageMetadata[0] ? pageData.imageMetadata[0] : {};
            
            heroImagesData = [{
                url: getImagePath('page_settings', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype,
                // Include per-image title and description if provided
                title: metadata.title || { en: '', per: '', ps: '' },
                description: metadata.description || { en: '', per: '', ps: '' }
            }];
        }

        // Parse the data from FormData or get from body
        let pageData = {};
        if (req.body.data) {
            try {
                pageData = JSON.parse(req.body.data);
            } catch (error) {
                console.error('Error parsing page settings data:', error);
                return res.status(400).json({
                    success: false,
                    message: 'Invalid page settings data format'
                });
            }
        } else {
            pageData = req.body;
        }

        const { pageName, heroImages, title, description, isActive } = pageData;
        
        // Prepare update object
        const updateData = {
            pageName,
            isActive: isActive !== undefined ? isActive : true
        };

        // Set hero images data (either from upload or existing)
        if (heroImagesData.length > 0) {
            updateData.heroImages = heroImagesData;
        } else if (heroImages && Array.isArray(heroImages)) {
            updateData.heroImages = heroImages;
        }

        // Only update title if it has actual content
        if (title && (title.en || title.per || title.ps)) {
            updateData.title = title;
        }

        // Only update description if it has actual content
        if (description && (description.en || description.per || description.ps)) {
            updateData.description = description;
        }

        const pageSettings = await pageSettingsModel.findOneAndUpdate(
            { pageName },
            updateData,
            { 
                upsert: true, 
                new: true, 
                runValidators: true 
            }
        );
        
        // Clean hero images to remove any base64 data before sending response
        const cleanedHeroImages = cleanHeroImages(pageSettings.heroImages);
        const heroImageUrl = getValidImageUrl(cleanedHeroImages);
        
        res.status(200).json({
            success: true,
            data: {
                _id: pageSettings._id,
                pageName: pageSettings.pageName,
                heroImages: cleanedHeroImages,
                heroImage: heroImageUrl,
                title: pageSettings.title,
                description: pageSettings.description,
                isActive: pageSettings.isActive,
                createdAt: pageSettings.createdAt,
                updatedAt: pageSettings.updatedAt
            },
            details: {
                pageName: pageSettings.pageName,
                isActive: pageSettings.isActive,
                hasHeroImages: !!(cleanedHeroImages && cleanedHeroImages.length > 0),
                heroImagesCount: cleanedHeroImages ? cleanedHeroImages.length : 0,
                heroImagesUrls: cleanedHeroImages ? cleanedHeroImages.map(img => typeof img === 'string' ? img : img.url) : [],
                hasTitle: !!(pageSettings.title?.en || pageSettings.title?.per || pageSettings.title?.ps),
                hasDescription: !!(pageSettings.description?.en || pageSettings.description?.per || pageSettings.description?.ps),
                operation: pageSettings.createdAt.getTime() === pageSettings.updatedAt.getTime() ? 'created' : 'updated',
                lastUpdated: pageSettings.updatedAt
            },
            message: 'Page settings saved successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to save page settings',
            error: error.message
        });
    }
};

// Update hero image for a specific page
export const updatePageHeroImage = async (req, res) => {
    try {
        console.log('=== UPDATE PAGE HERO IMAGE CONTROLLER START ===');
        console.log('Request method:', req.method);
        console.log('Request URL:', req.url);
        console.log('Request headers:', req.headers);
        console.log('Request body keys:', Object.keys(req.body));
        console.log('Request files:', req.files ? req.files.length : 'No files');
        
        const { pageName } = req.params;
        
        // Get existing data first to check for old images
        const existingData = await pageSettingsModel.findOne({ pageName });
        
        // Parse the data from FormData or get from body
        let pageData = {};
        if (req.body.data) {
            try {
                console.log('Raw data from request:', req.body.data);
                pageData = JSON.parse(req.body.data);
                console.log('Parsed page data:', pageData);
            } catch (error) {
                console.error('Error parsing page settings data:', error);
                console.error('Raw data that failed to parse:', req.body.data);
                return res.status(400).json({
                    success: false,
                    message: 'Invalid page settings data format',
                    error: error.message
                });
            }
        } else {
            pageData = req.body;
            console.log('Using direct body data:', pageData);
        }

        const { heroImages, bodyImage, title, description, isActive } = pageData;
        
        // Debug logging
        console.log('=== UPDATE PAGE HERO IMAGE DEBUG ===');
        console.log('PageName:', pageName);
        console.log('Received heroImages:', heroImages);
        console.log('Files uploaded:', req.files ? req.files.length : 0);
        
        // Prepare array for new uploaded images
        let newUploadedImages = [];
        
        // Handle multiple image uploads (only for hero images, not body image)
        if (req.files && Array.isArray(req.files)) {
            // Filter out body image files - only process hero image files
            const heroImageFiles = req.files.filter(file => file.fieldname === 'images');
            newUploadedImages = heroImageFiles.map((file, index) => {
                // Try to get corresponding metadata from request body
                const metadata = pageData.imageMetadata && pageData.imageMetadata[index] ? pageData.imageMetadata[index] : {};
                
                return {
                    url: getImagePath('page_settings', file.filename),
                    filename: file.filename,
                    originalName: file.originalname,
                    size: file.size,
                    mimetype: file.mimetype,
                    // Include per-image title and description if provided
                    title: metadata.title || { en: '', per: '', ps: '' },
                    description: metadata.description || { en: '', per: '', ps: '' }
                };
            });
            console.log('New uploaded hero images:', newUploadedImages.length);
        } else if (req.file) {
            // Handle single file upload for backward compatibility
            const metadata = pageData.imageMetadata && pageData.imageMetadata[0] ? pageData.imageMetadata[0] : {};
            
            newUploadedImages = [{
                url: getImagePath('page_settings', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype,
                // Include per-image title and description if provided
                title: metadata.title || { en: '', per: '', ps: '' },
                description: metadata.description || { en: '', per: '', ps: '' }
            }];
        }
        
        // Filter existing images to keep (from request body)
        let existingImagesToKeep = [];
        if (heroImages && Array.isArray(heroImages)) {
            // Filter out base64 data - only allow valid URLs, and preserve title/description
            existingImagesToKeep = heroImages.filter(img => {
                const imageStr = typeof img === 'string' ? img : (img?.url || '');
                // Reject base64 encoded images (they're too large for DB and should be uploaded as files)
                return imageStr && !imageStr.startsWith('data:image') && !imageStr.startsWith('blob:');
            }).map(img => {
                // Ensure each image has the proper structure with title and description
                if (typeof img === 'string') {
                    return {
                        url: img,
                        title: { en: '', per: '', ps: '' },
                        description: { en: '', per: '', ps: '' }
                    };
                }
                // If it's already an object, ensure it has title and description
                return {
                    ...img,
                    title: img.title || { en: '', per: '', ps: '' },
                    description: img.description || { en: '', per: '', ps: '' }
                };
            });
            console.log('Existing images to keep:', existingImagesToKeep.length);
        }
        
        // Merge existing images to keep with new uploaded images
        const finalHeroImages = [...existingImagesToKeep, ...newUploadedImages];
        console.log('Final merged images:', finalHeroImages.length);
        
        // Handle body image upload
        let bodyImageData = null;
        if (req.files && Array.isArray(req.files)) {
            // Look for body image file specifically
            const bodyImageFile = req.files.find(file => file.fieldname === 'bodyImage');
            if (bodyImageFile) {
                bodyImageData = {
                    url: getImagePath('page_settings', bodyImageFile.filename),
                    filename: bodyImageFile.filename,
                    originalName: bodyImageFile.originalname,
                    size: bodyImageFile.size,
                    mimetype: bodyImageFile.mimetype
                };
                console.log('Body image uploaded:', bodyImageData.filename);
            }
        }
        
        // If bodyImage is provided as URL (existing image), use it
        if (bodyImage && !bodyImageData) {
            if (typeof bodyImage === 'string' && !bodyImage.startsWith('data:image') && !bodyImage.startsWith('blob:')) {
                bodyImageData = bodyImage;
            } else if (typeof bodyImage === 'object' && bodyImage.url) {
                bodyImageData = bodyImage;
            }
        }
        
        console.log('=== END DEBUG ===');
        
        // Delete images that are no longer in the final array
        if (existingData && existingData.heroImages && existingData.heroImages.length > 0) {
            existingData.heroImages.forEach(oldImg => {
                const oldImgUrl = typeof oldImg === 'string' ? oldImg : oldImg.url;
                // Check if this old image is still in the final array
                const isKept = finalHeroImages.some(newImg => {
                    const newImgUrl = typeof newImg === 'string' ? newImg : newImg.url;
                    return oldImgUrl === newImgUrl;
                });
                // If not kept, delete it
                if (!isKept && oldImgUrl) {
                    deleteImage(oldImgUrl);
                }
            });
        }
        
        // Delete old body image if it exists and is being replaced
        if (existingData && existingData.bodyImage && bodyImageData) {
            const oldBodyImageUrl = typeof existingData.bodyImage === 'string' ? existingData.bodyImage : existingData.bodyImage.url;
            const newBodyImageUrl = typeof bodyImageData === 'string' ? bodyImageData : bodyImageData.url;
            if (oldBodyImageUrl !== newBodyImageUrl && oldBodyImageUrl) {
                deleteImage(oldBodyImageUrl);
            }
        }
        
        // Prepare update object
        const updateData = {
            pageName,
            isActive: isActive !== undefined ? isActive : true,
            heroImages: finalHeroImages
        };
        
        // Add body image if provided
        if (bodyImageData) {
            updateData.bodyImage = bodyImageData;
        }

        // Only update title if it has actual content
        if (title && (title.en || title.per || title.ps)) {
            updateData.title = title;
        }

        // Only update description if it has actual content
        if (description && (description.en || description.per || description.ps)) {
            updateData.description = description;
        }

        const pageSettings = await pageSettingsModel.findOneAndUpdate(
            { pageName },
            updateData,
            { 
                upsert: true, 
                new: true, 
                runValidators: true 
            }
        );
        
        // Clean hero images to remove any base64 data before sending response
        const cleanedHeroImages = cleanHeroImages(pageSettings.heroImages);
        const heroImageUrl = getValidImageUrl(cleanedHeroImages);
        
        // Clean body image
        let cleanedBodyImage = null;
        if (pageSettings.bodyImage) {
            if (typeof pageSettings.bodyImage === 'string') {
                cleanedBodyImage = makeAbsoluteUrl(pageSettings.bodyImage);
            } else if (pageSettings.bodyImage && typeof pageSettings.bodyImage === 'object' && pageSettings.bodyImage.url) {
                cleanedBodyImage = {
                    ...pageSettings.bodyImage,
                    url: makeAbsoluteUrl(pageSettings.bodyImage.url)
                };
            }
        }
        
        res.status(200).json({
            success: true,
            data: {
                _id: pageSettings._id,
                pageName: pageSettings.pageName,
                heroImages: cleanedHeroImages,
                heroImage: heroImageUrl,
                bodyImage: cleanedBodyImage,
                title: pageSettings.title,
                description: pageSettings.description,
                isActive: pageSettings.isActive,
                createdAt: pageSettings.createdAt,
                updatedAt: pageSettings.updatedAt
            },
            details: {
                pageName: pageSettings.pageName,
                isActive: pageSettings.isActive,
                hasHeroImages: !!(cleanedHeroImages && cleanedHeroImages.length > 0),
                heroImagesCount: cleanedHeroImages ? cleanedHeroImages.length : 0,
                heroImagesUrls: cleanedHeroImages ? cleanedHeroImages.map(img => typeof img === 'string' ? img : img.url) : [],
                hasBodyImage: !!cleanedBodyImage,
                hasTitle: !!(pageSettings.title?.en || pageSettings.title?.per || pageSettings.title?.ps),
                hasDescription: !!(pageSettings.description?.en || pageSettings.description?.per || pageSettings.description?.ps),
                operation: 'hero_images_updated',
                lastUpdated: pageSettings.updatedAt
            },
            message: 'Page settings updated successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update page settings',
            error: error.message
        });
    }
};

// Update body image for a specific page
export const updatePageBodyImage = async (req, res) => {
    try {
        console.log('=== UPDATE PAGE BODY IMAGE CONTROLLER START ===');
        console.log('Request method:', req.method);
        console.log('Request URL:', req.url);
        console.log('Request files:', req.files ? req.files.length : 'No files');
        
        const { pageName } = req.params;
        
        // Get existing data first to check for old body image
        const existingData = await pageSettingsModel.findOne({ pageName });
        
        // Parse the data from FormData or get from body
        let pageData = {};
        if (req.body.data) {
            try {
                console.log('Raw data from request:', req.body.data);
                pageData = JSON.parse(req.body.data);
                console.log('Parsed page data:', pageData);
            } catch (error) {
                console.error('Error parsing page settings data:', error);
                console.error('Raw data that failed to parse:', req.body.data);
                return res.status(400).json({
                    success: false,
                    message: 'Invalid page settings data format',
                    error: error.message
                });
            }
        } else {
            pageData = req.body;
            console.log('Using direct body data:', pageData);
        }

        const { title, description, isActive } = pageData;
        
        // Handle body image upload
        let bodyImageData = null;
        if (req.file) {
            bodyImageData = {
                url: getImagePath('page_settings', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
            console.log('Body image uploaded:', bodyImageData.filename);
        }
        
        // Delete old body image if it exists and is being replaced
        if (existingData && existingData.bodyImage && bodyImageData) {
            const oldBodyImageUrl = typeof existingData.bodyImage === 'string' ? existingData.bodyImage : existingData.bodyImage.url;
            const newBodyImageUrl = typeof bodyImageData === 'string' ? bodyImageData : bodyImageData.url;
            if (oldBodyImageUrl !== newBodyImageUrl && oldBodyImageUrl) {
                deleteImage(oldBodyImageUrl);
            }
        }
        
        // Prepare update object
        const updateData = {
            pageName,
            isActive: isActive !== undefined ? isActive : true
        };
        
        // Add body image if provided
        if (bodyImageData) {
            updateData.bodyImage = bodyImageData;
        }

        // Only update title if it has actual content
        if (title && (title.en || title.per || title.ps)) {
            updateData.title = title;
        }

        // Only update description if it has actual content
        if (description && (description.en || description.per || description.ps)) {
            updateData.description = description;
        }

        const pageSettings = await pageSettingsModel.findOneAndUpdate(
            { pageName },
            updateData,
            { 
                upsert: true, 
                new: true, 
                runValidators: true 
            }
        );
        
        // Clean body image
        let cleanedBodyImage = null;
        if (pageSettings.bodyImage) {
            if (typeof pageSettings.bodyImage === 'string') {
                cleanedBodyImage = makeAbsoluteUrl(pageSettings.bodyImage);
            } else if (pageSettings.bodyImage && typeof pageSettings.bodyImage === 'object' && pageSettings.bodyImage.url) {
                cleanedBodyImage = {
                    ...pageSettings.bodyImage,
                    url: makeAbsoluteUrl(pageSettings.bodyImage.url)
                };
            }
        }
        
        res.status(200).json({
            success: true,
            data: {
                _id: pageSettings._id,
                pageName: pageSettings.pageName,
                bodyImage: cleanedBodyImage,
                title: pageSettings.title,
                description: pageSettings.description,
                isActive: pageSettings.isActive,
                createdAt: pageSettings.createdAt,
                updatedAt: pageSettings.updatedAt
            },
            details: {
                pageName: pageSettings.pageName,
                isActive: pageSettings.isActive,
                hasBodyImage: !!cleanedBodyImage,
                hasTitle: !!(pageSettings.title?.en || pageSettings.title?.per || pageSettings.title?.ps),
                hasDescription: !!(pageSettings.description?.en || pageSettings.description?.per || pageSettings.description?.ps),
                operation: 'body_image_updated',
                lastUpdated: pageSettings.updatedAt
            },
            message: 'Body image updated successfully'
        });
    } catch (error) {
        console.error('Error updating body image:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update body image',
            error: error.message
        });
    }
};

// Delete page settings
export const deletePageSettings = async (req, res) => {
    try {
        const { pageName } = req.params;
        
        const pageSettings = await pageSettingsModel.findOneAndDelete({ pageName });
        
        if (!pageSettings) {
            return res.status(404).json({
                success: false,
                message: 'Page settings not found'
            });
        }

        // Delete associated hero images if they exist
        if (pageSettings.heroImages && pageSettings.heroImages.length > 0) {
            pageSettings.heroImages.forEach(img => {
                if (img.url) {
                    deleteImage(img.url);
                }
            });
        }
        
        // Delete associated body image if it exists
        if (pageSettings.bodyImage) {
            const bodyImageUrl = typeof pageSettings.bodyImage === 'string' ? pageSettings.bodyImage : pageSettings.bodyImage.url;
            if (bodyImageUrl) {
                deleteImage(bodyImageUrl);
            }
        }
        
        res.status(200).json({
            success: true,
            details: {
                deletedPageName: pageSettings.pageName,
                hadHeroImages: !!(pageSettings.heroImages && pageSettings.heroImages.length > 0),
                heroImagesCount: pageSettings.heroImages ? pageSettings.heroImages.length : 0,
                wasActive: pageSettings.isActive,
                operation: 'deleted',
                deletedAt: new Date().toISOString()
            },
            message: 'Page settings deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete page settings',
            error: error.message
        });
    }
};