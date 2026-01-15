import pageSettingsModel from "../models/pageSettingsModel.js";
import mongoose from "mongoose";
import { uploadSingle, uploadMultiple, handleUploadError, getImagePath } from '../middleware/imageUpload.js';
import { deleteImage, saveBase64Image } from '../utils/imageUtils.js';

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

// Helper function to clean heroImages array (remove base64 strings, keep objects and absolutize URLs)
const cleanHeroImages = (heroImagesArray) => {
    if (!heroImagesArray) return [];

    const result = [];
    for (const img of heroImagesArray) {
        if (typeof img === 'string') {
            if (img.startsWith('data:image')) {
                // skip base64 strings in responses
                continue;
            }
            result.push(makeAbsoluteUrl(img));
        } else if (img && typeof img === 'object') {
            // If url present and not base64, absolutize it; otherwise keep object to preserve metadata
            if (typeof img.url === 'string' && img.url.length > 0) {
                if (img.url.startsWith('data:image')) {
                    // do not include base64 urls in responses
                    result.push({ ...img, url: undefined });
                } else {
                    result.push({ ...img, url: makeAbsoluteUrl(img.url) });
                }
            } else {
                // No url: keep metadata object
                result.push({ ...img });
            }
        }
    }
    return result;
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
        let { pageName } = req.params;

        // Normalize common aliases
        const aliasMap = {
            '/': 'home',
            'homepage': 'home',
            'index': 'home',
            'root': 'home',
            'landing': 'home',
            'home-page': 'home',
            'home_page': 'home'
        };
        const normalized = aliasMap[pageName] || pageName;

        // Try direct match first
        let pageSettings = await pageSettingsModel.findOne({ pageName: normalized });

        // If not found, try alias set search (including original and normalized)
        if (!pageSettings) {
            const candidates = Array.from(new Set([
                pageName,
                normalized,
                '/', 'homepage', 'index', 'root', 'landing', 'home-page', 'home_page'
            ]));
            pageSettings = await pageSettingsModel.findOne({ pageName: { $in: candidates } });
        }
        
        // If still not found, return a safe default instead of 404
        if (!pageSettings) {
            return res.status(200).json({
                success: true,
                data: {
                    pageName: normalized,
                    heroImages: [],
                    heroImage: null,
                    bodyImage: null,
                    title: { en: '', per: '', ps: '' },
                    description: { en: '', per: '', ps: '' },
                    isActive: true
                },
                details: {
                    pageName: normalized,
                    isActive: true,
                    hasHeroImages: false,
                    heroImagesCount: 0,
                    heroImagesUrls: [],
                    hasBodyImage: false,
                    hasTitle: false,
                    hasDescription: false,
                    totalFields: {
                        heroImages: false,
                        bodyImage: false,
                        titleEn: false,
                        titlePer: false,
                        titlePs: false,
                        descriptionEn: false,
                        descriptionPer: false,
                        descriptionPs: false
                    }
                },
                message: 'Page settings not found. Returning defaults.'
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
        // Parse the data from FormData FIRST (before using it)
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

        // Normalize per-image metadata arrays for uploads
        if (!Array.isArray(pageData.imageMetadata)) {
            if (Array.isArray(pageData.heroImageMeta)) {
                pageData.imageMetadata = pageData.heroImageMeta;
            } else if (Array.isArray(pageData.heroImagesData)) {
                pageData.imageMetadata = pageData.heroImagesData;
            }
        }
        const { pageName: bodyPageName, heroImages, title, description, isActive, replaceHeroImages = false } = pageData;
        const pageName = bodyPageName || req.params?.pageName;
        
        // Get existing data to check for old images (now we have pageName from parsed data)
        const existingData = await pageSettingsModel.findOne({ pageName });

        // Apply deletion of specific existing hero images if requested
        let existingHeroImages = existingData?.heroImages ? [...existingData.heroImages] : [];
        const deleteUrls = Array.isArray(pageData.heroDeleteUrls) ? pageData.heroDeleteUrls : [];
        if (deleteUrls.length) {
            const toDelete = new Set(deleteUrls);
            existingHeroImages = existingHeroImages.filter(img => {
                const url = typeof img === 'string' ? img : img?.url;
                return url && !toDelete.has(url);
            });
        }
        
        // Handle multiple image uploads
        let heroImagesData = [];
        let bodyImageData = null;
        
        // uploadFields returns req.files as an object with fieldnames as keys
        if (req.files) {
            // Alias alternative field names to expected ones to be permissive
            if (!req.files.images) {
                if (req.files.pagesettings) req.files.images = req.files.pagesettings;
                else if (req.files.heroImages) req.files.images = Array.isArray(req.files.heroImages) ? req.files.heroImages : [req.files.heroImages];
                else if (req.files.heroImage) req.files.images = Array.isArray(req.files.heroImage) ? req.files.heroImage : [req.files.heroImage];
                else if (req.files.image) req.files.images = Array.isArray(req.files.image) ? req.files.image : [req.files.image];
            }
            // Handle hero images (fieldname: 'images')
            if (req.files.images && Array.isArray(req.files.images) && req.files.images.length > 0) {
                // Delete old hero images if they exist
                if (existingData && existingData.heroImages && existingData.heroImages.length > 0) {
                    existingData.heroImages.forEach(img => {
                        if (img.url) {
                            deleteImage(img.url);
                        }
                    });
                }
                
                // Process hero images
                heroImagesData = req.files.images.map((file, index) => {
                    const metaArr = Array.isArray(pageData.imageMetadata)
                        ? pageData.imageMetadata
                        : (Array.isArray(pageData.heroImageMeta)
                            ? pageData.heroImageMeta
                            : (Array.isArray(pageData.heroImagesData)
                                ? pageData.heroImagesData
                                : []));
                    const metadata = metaArr[index] ? metaArr[index] : {};
                    return {
                        url: getImagePath('page_settings', file.filename),
                        filename: file.filename,
                        originalName: file.originalname,
                        size: file.size,
                        mimetype: file.mimetype,
                        title: metadata.title || { en: '', per: '', ps: '' },
                        description: metadata.description || { en: '', per: '', ps: '' }
                    };
                });
            }
            
            // Handle body image (fieldname: 'bodyImage')
            if (req.files.bodyImage && Array.isArray(req.files.bodyImage) && req.files.bodyImage.length > 0) {
                // Delete old body image if it exists
                if (existingData && existingData.bodyImage) {
                    const oldBodyImageUrl = typeof existingData.bodyImage === 'string' 
                        ? existingData.bodyImage 
                        : existingData.bodyImage.url;
                    if (oldBodyImageUrl) {
                        deleteImage(oldBodyImageUrl);
                    }
                }
                
                const bodyImageFile = req.files.bodyImage[0];
                bodyImageData = {
                    url: getImagePath('page_settings', bodyImageFile.filename),
                    filename: bodyImageFile.filename,
                    originalName: bodyImageFile.originalname,
                    size: bodyImageFile.size,
                    mimetype: bodyImageFile.mimetype
                };
            }
        } else if (req.file) {
            // Handle single file upload for backward compatibility
            // Treat single file as hero image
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
                title: metadata.title || { en: '', per: '', ps: '' },
                description: metadata.description || { en: '', per: '', ps: '' }
            }];
        }
        
        // Prepare update object
        const updateData = {
            pageName,
            isActive: isActive !== undefined ? isActive : true
        };

        // Set hero images data (either from upload or existing)
        if (heroImagesData.length > 0) {
            // If replaceHeroImages is true, replace entirely; else append to existing
            if (replaceHeroImages) {
                updateData.heroImages = heroImagesData;
            } else if (Array.isArray(existingHeroImages)) {
                updateData.heroImages = [...existingHeroImages, ...heroImagesData];
            } else {
                updateData.heroImages = heroImagesData;
            }
        } else if (heroImages && Array.isArray(heroImages)) {
            // If heroImages provided in JSON, allow base64/data URIs and also preserve objects without url (metadata-only)
            const sanitized = [];
            for (const img of heroImages) {
                if (typeof img === 'string') {
                    if (img.startsWith('data:image')) {
                        const saved = saveBase64Image('page_settings', img);
                        if (saved) sanitized.push(saved);
                    } else {
                        // Keep string as-is (assumed to be URL or relative path)
                        sanitized.push(img);
                    }
                } else if (img && typeof img === 'object') {
                    const urlVal = img.url;
                    if (typeof urlVal === 'string' && urlVal.startsWith('data:image')) {
                        const saved = saveBase64Image('page_settings', urlVal);
                        if (saved) sanitized.push({ ...img, url: saved });
                        else sanitized.push({ ...img, url: undefined });
                    } else if (typeof urlVal === 'string' && urlVal) {
                        sanitized.push({ ...img, url: urlVal });
                    } else {
                        // No url provided: preserve metadata object as-is so client gets back what it sent
                        sanitized.push({ ...img });
                    }
                }
            }

            // If separate metadata array provided (heroImagesData/heroImageMeta), merge it into sanitized entries by index
            const metaList = Array.isArray(pageData.heroImagesData) ? pageData.heroImagesData : (Array.isArray(pageData.heroImageMeta) ? pageData.heroImageMeta : []);
            if (metaList.length) {
                for (let i = 0; i < Math.min(metaList.length, sanitized.length); i++) {
                    const meta = metaList[i] || {};
                    if (typeof sanitized[i] === 'string') {
                        // Convert to object to carry metadata
                        sanitized[i] = { url: sanitized[i] };
                    }
                    sanitized[i] = {
                        ...(sanitized[i] || {}),
                        title: meta.title || (sanitized[i]?.title || { en: '', per: '', ps: '' }),
                        description: meta.description || (sanitized[i]?.description || { en: '', per: '', ps: '' }),
                        btn1: meta.btn1 || sanitized[i]?.btn1,
                        btn2: meta.btn2 || sanitized[i]?.btn2
                    };
                }
            }

            if (replaceHeroImages) {
                updateData.heroImages = sanitized;
            } else if (Array.isArray(existingHeroImages)) {
                updateData.heroImages = [...existingHeroImages, ...sanitized];
            } else {
                updateData.heroImages = sanitized;
            }
        } else {
            // No new heroImages array provided; if metadata list exists, use it directly so metadata is persisted
            const metaList = Array.isArray(pageData.heroImagesData) ? pageData.heroImagesData : (Array.isArray(pageData.heroImageMeta) ? pageData.heroImageMeta : []);
            if (metaList.length) {
                if (replaceHeroImages) {
                    updateData.heroImages = metaList;
                } else if (Array.isArray(existingHeroImages)) {
                    updateData.heroImages = [...existingHeroImages, ...metaList];
                } else {
                    updateData.heroImages = metaList;
                }
            }
        }

        // Set body image data if uploaded
        if (bodyImageData) {
            updateData.bodyImage = bodyImageData;
        } else if (pageData.bodyImage) {
            // If bodyImage is provided as base64/data URI in JSON, save to disk and store URL
            if (typeof pageData.bodyImage === 'string' && pageData.bodyImage.startsWith('data:image')) {
                const saved = saveBase64Image('page_settings', pageData.bodyImage);
                if (saved) updateData.bodyImage = saved;
            } else if (typeof pageData.bodyImage === 'string') {
                // URL string (existing image)
                updateData.bodyImage = pageData.bodyImage;
            } else if (typeof pageData.bodyImage === 'object' && pageData.bodyImage.url) {
                updateData.bodyImage = pageData.bodyImage;
            }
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
                bodyImageUrl: cleanedBodyImage ? (typeof cleanedBodyImage === 'string' ? cleanedBodyImage : cleanedBodyImage.url) : null,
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

        // Normalize per-image metadata arrays for uploads
        if (!Array.isArray(pageData.imageMetadata)) {
            if (Array.isArray(pageData.heroImageMeta)) {
                pageData.imageMetadata = pageData.heroImageMeta;
            } else if (Array.isArray(pageData.heroImagesData)) {
                pageData.imageMetadata = pageData.heroImagesData;
            }
        }
        const { heroImages, bodyImage, title, description, isActive } = pageData;
        const pageNameParam = req.params?.pageName;
        const effectivePageName = pageNameParam || pageData.pageName;
        
        // Debug logging
        console.log('=== UPDATE PAGE HERO IMAGE DEBUG ===');
        console.log('PageName:', pageName);
        console.log('Received heroImages:', heroImages);
        console.log('Files uploaded:', req.files ? req.files.length : 0);
        
        // Prepare array for new uploaded images
        let newUploadedImages = [];
        
        // Handle multiple image uploads (only for hero images, not body image)
        if (req.files) {
            let heroImageFiles = [];
            if (Array.isArray(req.files)) {
                // Multer .any() case as array
                heroImageFiles = req.files.filter(file => file.fieldname === 'images' || file.fieldname === 'image' || file.fieldname === 'heroImage');
            } else if (req.files.images || req.files.image || req.files.heroImage) {
                // Multer .fields() normalized to object map
                heroImageFiles = [
                    ...(req.files.images || []),
                    ...(req.files.image || []),
                    ...(req.files.heroImage || [])
                ];
            }
            if (heroImageFiles.length > 0) {
                newUploadedImages = heroImageFiles.map((file, index) => {
                    const metaArr = Array.isArray(pageData.imageMetadata)
                        ? pageData.imageMetadata
                        : (Array.isArray(pageData.heroImageMeta)
                            ? pageData.heroImageMeta
                            : (Array.isArray(pageData.heroImagesData)
                                ? pageData.heroImagesData
                                : []));
                    const metadata = metaArr[index] ? metaArr[index] : {};
                    return {
                        url: getImagePath('page_settings', file.filename),
                        filename: file.filename,
                        originalName: file.originalname,
                        size: file.size,
                        mimetype: file.mimetype,
                        title: metadata.title || { en: '', per: '', ps: '' },
                        description: metadata.description || { en: '', per: '', ps: '' }
                    };
                });
                console.log('New uploaded hero images:', newUploadedImages.length, heroImageFiles.map(f => ({ field: f.fieldname, name: f.originalname })) );
            }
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

// Delete page settings (generalized): delete all variants for a given pageName (no id required)
export const deletePageSettings = async (req, res) => {
    try {
        const { pageName } = req.params;

        // Normalize common aliases similar to GET
        const aliasMap = {
            '/': 'home',
            'homepage': 'home',
            'index': 'home',
            'root': 'home',
            'landing': 'home',
            'home-page': 'home',
            'home_page': 'home'
        };
        const normalized = aliasMap[pageName] || pageName;

        // Build candidate list of names to delete for general clean-up
        const candidates = Array.from(new Set([
            pageName,
            normalized,
            '/', 'homepage', 'index', 'root', 'landing', 'home-page', 'home_page'
        ]));

        // Find all matching docs first (so we can delete their files safely)
        const docs = await pageSettingsModel.find({ pageName: { $in: candidates } });

        if (!docs || docs.length === 0) {
            return res.status(200).json({
                success: true,
                details: {
                    deletedCount: 0,
                    deletedPageNames: [],
                    operation: 'deleted',
                    deletedAt: new Date().toISOString()
                },
                message: 'No matching page settings found to delete'
            });
        }

        // Delete associated files for each doc
        for (const doc of docs) {
            // Hero images
            if (doc.heroImages && doc.heroImages.length > 0) {
                doc.heroImages.forEach(img => {
                    const url = typeof img === 'string' ? img : img?.url;
                    if (url) deleteImage(url);
                });
            }
            // Body image
            if (doc.bodyImage) {
                const bodyImageUrl = typeof doc.bodyImage === 'string' ? doc.bodyImage : doc.bodyImage.url;
                if (bodyImageUrl) deleteImage(bodyImageUrl);
            }
        }

        // Perform bulk delete
        const result = await pageSettingsModel.deleteMany({ pageName: { $in: candidates } });

        return res.status(200).json({
            success: true,
            details: {
                deletedCount: result?.deletedCount || docs.length,
                deletedPageNames: docs.map(d => d.pageName),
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