import galleryModel from "../models/galleryModel.js";
import mongoose from "mongoose";

import { uploadSingle, uploadMultiple, uploadFields, handleUploadError, getImagePath } from '../middleware/imageUpload.js';
import { deleteImage } from '../utils/imageUtils.js';
import { findContentBySlug, getLocalizedText, createSlug } from '../utils/slugUtils.js';
export const getAllGallery = async (req, res) => {
    try{
        const getGalleryData = await galleryModel.find({});
        
        // Transform image URLs to full URLs
        const transformImageUrl = (imagePath) => {
            if (!imagePath) return null;
            if (typeof imagePath !== 'string') return null;
            if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) return imagePath;
            if (imagePath.startsWith('/')) return `${req.protocol}://${req.get('host')}${imagePath}`;
            return imagePath;
        };
        
        // Ensure video field is included even if null and transform image URLs
        const processedData = getGalleryData.map(item => {
            const itemObj = item.toObject ? item.toObject() : item;
            
            // Transform image.url if it exists
            if (itemObj.image && itemObj.image.url) {
                itemObj.image = {
                    ...itemObj.image,
                    url: transformImageUrl(itemObj.image.url)
                };
            }
            
            // Transform images array URLs
            if (itemObj.images && Array.isArray(itemObj.images)) {
                itemObj.images = itemObj.images.map(img => {
                    if (img && img.url) {
                        return {
                            ...img,
                            url: transformImageUrl(img.url)
                        };
                    }
                    return img;
                });
            }
            
            // Transform video.url if it exists
            if (itemObj.video && itemObj.video.url) {
                itemObj.video = {
                    ...itemObj.video,
                    url: transformImageUrl(itemObj.video.url)
                };
            }
            
            return {
                ...itemObj,
                video: itemObj.video || null
            };
        });
        
        res.status(200).json({
            success: true,
            data: processedData,
            message: 'Gallery data fetched successfully'
        });
    } 
    catch(error){
        res.status(500).json({
            success: false,
            message: 'failed to fetch gallery from database'
        });
    }
};

export const postGallery = async (req, res) => {
    try {
        // Handle media upload
        let imageData = null;
        let videoData = null;
        let imagesData = [];
        
        // Support mixed fields: image, images[], video
        if (req.files && req.files.video && Array.isArray(req.files.video) && req.files.video[0]) {
            const file = req.files.video[0];
            videoData = {
                url: getImagePath('gallery', file.filename),
                filename: file.filename,
                originalName: file.originalname,
                size: file.size,
                mimetype: file.mimetype
            };
        }
        if (req.file) {
            imageData = {
                url: getImagePath('gallery', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }
        
        if (req.files) {
            if (Array.isArray(req.files)) {
                imagesData = req.files.map(file => ({
                    url: getImagePath('gallery', file.filename),
                    filename: file.filename,
                    originalName: file.originalname,
                    size: file.size,
                    mimetype: file.mimetype
                }));
            } else {
                // Handle multiple fields
                Object.keys(req.files).forEach(fieldName => {
                    const files = req.files[fieldName];
                    if (Array.isArray(files) && fieldName !== 'video') {
                        imagesData = files.map(file => ({
                            url: getImagePath('gallery', file.filename),
                            filename: file.filename,
                            originalName: file.originalname,
                            size: file.size,
                            mimetype: file.mimetype
                        }));
                    }
                });
            }
        }

        // Parse the JSON data from the 'data' field
        let galleryData = {};
        if (req.body.data) {
            try {
                galleryData = JSON.parse(req.body.data);
            } catch (parseError) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid JSON data format',
                    error: parseError.message
                });
            }
        }
        
        // Normalize multilingual fields to ensure strings at leafs
        const normalizeML = (obj) => {
            const toStr = (v) => {
                if (typeof v === 'string') return v;
                if (v && typeof v === 'object') return typeof v.en === 'string' ? v.en : '';
                return '';
            };
            return {
                en: toStr(obj?.en),
                per: toStr(obj?.per),
                ps: toStr(obj?.ps)
            };
        };

        const {
            title,
            type,
            description,
            category,
            knownDate,
            knownBy,
            currentLocation,
            floor,
            shelf,
            heroImage,
            mediaType,
            videoExternalUrl,
            program,
            project,
            event,
            province,
            featured,
            status
        } = galleryData;
        
        const doc = new galleryModel({
            title: normalizeML(title),
            type: normalizeML(type),
            description: normalizeML(description),
            category: normalizeML(category),
            knownDate,
            knownBy: normalizeML(knownBy),
            currentLocation: normalizeML(currentLocation),
            floor: normalizeML(floor),
            shelf: normalizeML(shelf),
            heroImage,
            mediaType: (mediaType === 'video' || videoData || videoExternalUrl) ? 'video' : 'image',
            image: imageData,
            video: videoData || (videoExternalUrl ? { externalUrl: videoExternalUrl } : null),
            images: imagesData,
            program: program || undefined,
            project: project || undefined,
            event: event || undefined,
            province: province || undefined,
            featured: featured === true || featured === 'true',
            status: status || 'published'
        });

        const galleryInfo = await doc.save();

        res.status(201).json({
            success: true,
            data: galleryInfo,
            message: 'Gallery item added successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'failed to add new media (image/video) to the database',
            error: error.message
        });
    }
};

export const findGalleryOrSearch = async (req, res) => {
  try {
    const { param } = req.params;
    
    // First check if it's a valid MongoDB ObjectId
    if (mongoose.Types.ObjectId.isValid(param)) {
      const galleryById = await galleryModel.findById(param);
      if (galleryById) {
        const itemObj = galleryById.toObject ? galleryById.toObject() : galleryById;
        return res.status(200).json({
          success: true,
          message: 'Gallery item found by ID',
          data: {
            ...itemObj,
            video: itemObj.video || null
          }
        });
      } else {
        // If ID is valid but not found, return immediately
        return res.status(404).json({
          success: false,
          message: 'Gallery item not found with the provided ID',
        });
      }
    }

    // Try to find by slug first
    try {
      const galleryBySlug = await findContentBySlug(galleryModel, param, 'title');
      
      if (galleryBySlug) {
        const itemObj = galleryBySlug.toObject ? galleryBySlug.toObject() : galleryBySlug;
        return res.status(200).json({
          success: true,
          message: 'Gallery item found by slug',
          data: {
            ...itemObj,
            video: itemObj.video || null
          }
        });
      }
    } catch (slugError) {
      console.log('Slug search error:', slugError);
      // Continue to regular search if slug search fails
    }

    let dateSearch = null;
    const potentialDate = new Date(param);
    if (!isNaN(potentialDate.getTime())) {
      const startOfDay = new Date(potentialDate);
      startOfDay.setHours(0, 0, 0, 0);
      
      const endOfDay = new Date(potentialDate);
      endOfDay.setHours(23, 59, 59, 999);
      
      dateSearch = {
        $or: [
          { knownDate: { $gte: startOfDay, $lte: endOfDay } },
          { createdAt: { $gte: startOfDay, $lte: endOfDay } },
          { updatedAt: { $gte: startOfDay, $lte: endOfDay } }
        ]
      };
    }

    const escapedParam = param.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const searchRegex = new RegExp(escapedParam, 'i');

    const textSearchQuery = {
      $or: [
        { 'type.en': { $regex: searchRegex } },
        { 'type.per': { $regex: searchRegex } },
        { 'type.ps': { $regex: searchRegex } },
        { 'knownBy.en': { $regex: searchRegex } },
        { 'knownBy.per': { $regex: searchRegex } },
        { 'knownBy.ps': { $regex: searchRegex } },
        { 'currentLocation.en': { $regex: searchRegex } },
        { 'currentLocation.per': { $regex: searchRegex } },
        { 'currentLocation.ps': { $regex: searchRegex } },
        { 'floor.en': { $regex: searchRegex } },
        { 'floor.per': { $regex: searchRegex } },
        { 'floor.ps': { $regex: searchRegex } },
        { 'shelf.en': { $regex: searchRegex } },
        { 'shelf.per': { $regex: searchRegex } },
        { 'shelf.ps': { $regex: searchRegex } }
      ]
    };

    const numericSearchQuery = {};
    if (!isNaN(param)) {
      // If param is a number, search numeric fields (if any exist)
      // For gallery model, you might want to search floor as number if it's numeric
      const numericValue = Number(param);
      // numericSearchQuery.someNumericField = numericValue;
      // Add numeric field searches here if you have them
    }

    let finalQuery = {};
    
    if (Object.keys(textSearchQuery.$or).length > 0 && Object.keys(numericSearchQuery).length > 0) {
      finalQuery = {
        $or: [
          textSearchQuery,
          numericSearchQuery
        ]
      };
    } else if (Object.keys(textSearchQuery.$or).length > 0) {
      finalQuery = textSearchQuery;
    } else if (Object.keys(numericSearchQuery).length > 0) {
      finalQuery = numericSearchQuery;
    }

    if (dateSearch) {
      if (Object.keys(finalQuery).length === 0) {
        finalQuery = dateSearch;
      } else {
        finalQuery = {
          $or: [
            finalQuery,
            dateSearch
          ]
        };
      }
    }

    if (Object.keys(finalQuery).length === 0) {
      return res.status(404).json({
        success: false,
        message: `No results found for "${param}".`,
      });
    }

    const searchResults = await galleryModel.find(finalQuery);

    if (searchResults.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No results found for "${param}". Please check your search term.`,
      });
    }

    // Ensure video field is included even if null
    const processedResults = searchResults.map(item => {
      const itemObj = item.toObject ? item.toObject() : item;
      return {
        ...itemObj,
        video: itemObj.video || null
      };
    });

    res.status(200).json({
      success: true,
      message: `Search results for "${param}"`,
      count: processedResults.length,
      data: processedResults,
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'An error occurred during the request',
      error: err.message,
    });
  }
};

// Simple status update function that bypasses validation
export const updateGalleryStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        console.log('🔄 updateGalleryStatus called with:', { id, status });
        
        // Update only the status field
        const updateData = await galleryModel.findByIdAndUpdate(
            id, 
            { status: status }, 
            { new: true }
        );
        
        console.log('📊 Database update result:', updateData ? 'SUCCESS' : 'NOT FOUND');
        console.log('📊 Updated item status:', updateData?.status);
        
        if (!updateData) {
            return res.status(404).json({
                success: false,
                message: 'Gallery item not found'
            });
        }
        
        // Ensure video field is included even if null
        const itemObj = updateData.toObject ? updateData.toObject() : updateData;
        const processedData = {
            ...itemObj,
            video: itemObj.video || null
        };
        
        res.status(200).json({
            success: true,
            data: processedData,
            message: 'Gallery item status updated successfully'
        });
        
    } catch (error) {
        console.error('Error updating gallery status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update gallery status',
            error: error.message
        });
    }
};

export const updateGallery = async (req, res) => {
    try {
        const { id } = req.params;
        const existingData = await galleryModel.findById(id);
        if (!existingData) {
            return res.status(404).json({ success: false, message: 'Gallery not found' });
        }

        let imageData = existingData.image || null;
        let videoData = existingData.video || null;
        let imagesData = existingData.images || [];

        if (req.files && req.files.video && Array.isArray(req.files.video) && req.files.video[0]) {
            // Delete old video if it exists
            if (existingData.video && existingData.video.url) {
                deleteImage(existingData.video.url);
            }
            const file = req.files.video[0];
            videoData = {
                url: getImagePath('gallery', file.filename),
                filename: file.filename,
                originalName: file.originalname,
                size: file.size,
                mimetype: file.mimetype
            };
        }

        // Handle image upload from req.file (single file)
        if (req.file) {
            // Delete old image if it exists
            if (existingData.image && existingData.image.url) {
                deleteImage(existingData.image.url);
            }
            imageData = {
                url: getImagePath('gallery', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }

        // Handle images from req.files (uploadFields puts files in req.files as object or array)
        if (req.files) {
            // Check if req.files is an array (from upload.any())
            if (Array.isArray(req.files) && req.files.length > 0) {
                // Filter out video files
                const imageFiles = req.files.filter(f => f.fieldname !== 'video' && f.mimetype && f.mimetype.startsWith('image/'));
                if (imageFiles.length > 0) {
                    // Delete old image if it exists (single image update)
                    if (existingData.image && existingData.image.url) {
                        deleteImage(existingData.image.url);
                    }
                    // Delete old images if they exist (multiple images update)
                    if (existingData.images && Array.isArray(existingData.images)) {
                        existingData.images.forEach(img => {
                            if (img.url) deleteImage(img.url);
                        });
                    }
                    // Use first image as main image, rest as images array
                    imageData = {
                        url: getImagePath('gallery', imageFiles[0].filename),
                        filename: imageFiles[0].filename,
                        originalName: imageFiles[0].originalname,
                        size: imageFiles[0].size,
                        mimetype: imageFiles[0].mimetype
                    };
                    if (imageFiles.length > 1) {
                        imagesData = imageFiles.slice(1).map(file => ({
                            url: getImagePath('gallery', file.filename),
                            filename: file.filename,
                            originalName: file.originalname,
                            size: file.size,
                            mimetype: file.mimetype
                        }));
                    }
                }
            } else if (typeof req.files === 'object' && !Array.isArray(req.files)) {
                // Handle req.files as object (from uploadFields)
                // Check for 'image' field
                if (req.files.image && Array.isArray(req.files.image) && req.files.image.length > 0) {
                    // Delete old image if it exists
                    if (existingData.image && existingData.image.url) {
                        deleteImage(existingData.image.url);
                    }
                    const file = req.files.image[0];
                    imageData = {
                        url: getImagePath('gallery', file.filename),
                        filename: file.filename,
                        originalName: file.originalname,
                        size: file.size,
                        mimetype: file.mimetype
                    };
                }
                // Check for 'images' field (multiple images)
                if (req.files.images && Array.isArray(req.files.images) && req.files.images.length > 0) {
                    // Delete old images if they exist
                    if (existingData.images && Array.isArray(existingData.images)) {
                        existingData.images.forEach(img => {
                            if (img.url) deleteImage(img.url);
                        });
                    }
                    imagesData = req.files.images.map(file => ({
                        url: getImagePath('gallery', file.filename),
                        filename: file.filename,
                        originalName: file.originalname,
                        size: file.size,
                        mimetype: file.mimetype
                    }));
                }
            }
        }

        if (req.body.data) {
            let galleryData = {};
            try {
                galleryData = JSON.parse(req.body.data);
            } catch (e) {
                return res.status(400).json({ success: false, message: 'Invalid JSON data format', error: e.message });
            }
            const { mediaType, videoExternalUrl } = galleryData;
            const normalizeML = (obj) => {
                const toStr = (v) => {
                    if (typeof v === 'string') return v;
                    if (v && typeof v === 'object') return typeof v.en === 'string' ? v.en : '';
                    return '';
                };
                return {
                    en: toStr(obj?.en),
                    per: toStr(obj?.per),
                    ps: toStr(obj?.ps)
                };
            };

            if (mediaType === 'video') {
                if (videoExternalUrl) {
                    videoData = { externalUrl: videoExternalUrl };
                }
            }
            const {
                title: updateTitle,
                type: updateType,
                description: updateDescription,
                category: updateCategory,
                knownBy: updateKnownBy,
                currentLocation: updateCurrentLocation,
                floor: updateFloor,
                shelf: updateShelf,
                program: updateProgram,
                project: updateProject,
                event: updateEvent,
                province: updateProvince,
                featured: updateFeatured,
                status: updateStatus,
                ...otherFields
            } = galleryData;
            
            const updateRow = {
                ...otherFields,
                title: normalizeML(updateTitle),
                type: normalizeML(updateType),
                description: normalizeML(updateDescription),
                category: normalizeML(updateCategory),
                knownBy: normalizeML(updateKnownBy),
                currentLocation: normalizeML(updateCurrentLocation),
                floor: normalizeML(updateFloor),
                shelf: normalizeML(updateShelf),
                mediaType: mediaType || (videoData ? 'video' : 'image'),
                image: imageData,
                video: videoData,
                images: imagesData
            };
            
            // Only update these fields if they are provided
            if (updateProgram !== undefined) updateRow.program = updateProgram || null;
            if (updateProject !== undefined) updateRow.project = updateProject || null;
            if (updateEvent !== undefined) updateRow.event = updateEvent || null;
            if (updateProvince !== undefined) updateRow.province = updateProvince || null;
            if (updateFeatured !== undefined) updateRow.featured = updateFeatured === true || updateFeatured === 'true';
            if (updateStatus !== undefined) updateRow.status = updateStatus;
            const updateData = await galleryModel.findByIdAndUpdate(id, updateRow, { new: true });
            
            // Transform image URLs to full URLs in response
            const transformImageUrl = (imagePath) => {
                if (!imagePath) return null;
                if (typeof imagePath !== 'string') return null;
                if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) return imagePath;
                if (imagePath.startsWith('/')) return `${req.protocol}://${req.get('host')}${imagePath}`;
                return imagePath;
            };
            
            const responseObj = updateData.toObject ? updateData.toObject() : updateData;
            
            // Transform image.url if it exists
            if (responseObj.image && responseObj.image.url) {
                responseObj.image = {
                    ...responseObj.image,
                    url: transformImageUrl(responseObj.image.url)
                };
            }
            
            // Transform images array URLs
            if (responseObj.images && Array.isArray(responseObj.images)) {
                responseObj.images = responseObj.images.map(img => {
                    if (img && img.url) {
                        return {
                            ...img,
                            url: transformImageUrl(img.url)
                        };
                    }
                    return img;
                });
            }
            
            // Transform video.url if it exists
            if (responseObj.video && responseObj.video.url) {
                responseObj.video = {
                    ...responseObj.video,
                    url: transformImageUrl(responseObj.video.url)
                };
            }
            
            return res.status(200).json({ success: true, data: responseObj, message: 'Gallery item updated successfully' });
        }

        return res.status(400).json({ success: false, message: 'No data provided' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update gallery item', error: error.message });
    }
};
export const deletegallery = async (req, res) => {
    try {
        const {id} = req.params;
        
        // Get existing data to check for images
        const existingData = await galleryModel.findById(id);
        if (!existingData) {
            return res.status(404).json({
                success: false,
                message: 'gallery data not found for deletion'
            });
        }

        
        // Delete associated images if they exist
        if (existingData.image && existingData.image.url) {
            deleteImage(existingData.image.url);
        }
        if (existingData.images && Array.isArray(existingData.images)) {
            existingData.images.forEach(img => {
                if (img.url) deleteImage(img.url);
            });
        }

        const deleteData = await galleryModel.findByIdAndDelete(id);

        res.status(200).json({
            success: true,
            data: deleteData,
            message: 'Data has been deleted successfully'
        });

    }
    catch(err)
    {
        res.status(500).json({
            success: false,
            message: 'Failed to delete your record',
            error: err.message
        });
    }
};
// Increment view count for a gallery item
export const incrementGalleryView = async (req, res) => {
    try {
        const { id } = req.params;
        
        
        
        
        
        // Handle both JSON body and query parameters
        let viewerId = req.body?.viewerId;
        if (!viewerId && req.query?.viewerId) {
            viewerId = req.query.viewerId;
        }
        
        
        
        
        if (!viewerId) {
            return res.status(400).json({
                success: false,
                message: 'Viewer ID is required',
                receivedBody: req.body,
                receivedQuery: req.query,
                contentType: req.get('Content-Type'),
                bodyKeys: req.body ? Object.keys(req.body) : 'no body',
                queryKeys: req.query ? Object.keys(req.query) : 'no query'
            });
        }
        
        const gallery = await galleryModel.findById(id);
        
        if (!gallery) {
            return res.status(404).json({
                success: false,
                message: 'Gallery not found'
            });
        }
        
        // Check if this viewer has already viewed this gallery
        if (gallery.viewedBy && gallery.viewedBy.includes(viewerId)) {
            return res.status(200).json({
                success: true,
                message: 'Gallery already viewed by this viewer',
                data: { 
                    views: gallery.views,
                    alreadyViewed: true
                }
            });
        }
        
        // Add viewer to viewedBy array and increment view count
        const updatedGallery = await galleryModel.findByIdAndUpdate(
            id,
            { 
                $inc: { views: 1 },
                $addToSet: { viewedBy: viewerId }
            },
            { new: true }
        );
        
        res.status(200).json({
            success: true,
            message: 'View count incremented successfully',
            data: { 
                views: updatedGallery.views,
                alreadyViewed: false
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to increment view count',
            error: error.message
        });
    }
};

// Increment like count for a gallery item
export const incrementGalleryLike = async (req, res) => {
    try {
        const { id } = req.params;
        
        
        
        
        
        // Handle both JSON body and query parameters
        let viewerId = req.body?.viewerId;
        if (!viewerId && req.query?.viewerId) {
            viewerId = req.query.viewerId;
        }
        
        
        
        
        if (!viewerId) {
            return res.status(400).json({
                success: false,
                message: 'Viewer ID is required',
                receivedBody: req.body,
                receivedQuery: req.query,
                contentType: req.get('Content-Type'),
                bodyKeys: req.body ? Object.keys(req.body) : 'no body',
                queryKeys: req.query ? Object.keys(req.query) : 'no query'
            });
        }
        
        const gallery = await galleryModel.findById(id);
        
        if (!gallery) {
            return res.status(404).json({
                success: false,
                message: 'Gallery not found'
            });
        }
        
        // Check if this viewer has already liked this gallery
        if (gallery.likedBy && gallery.likedBy.includes(viewerId)) {
            return res.status(200).json({
                success: true,
                message: 'Gallery already liked by this viewer',
                data: { 
                    likes: gallery.likes,
                    alreadyLiked: true
                }
            });
        }
        
        // Add viewer to likedBy array and increment like count
        const updatedGallery = await galleryModel.findByIdAndUpdate(
            id,
            { 
                $inc: { likes: 1 },
                $addToSet: { likedBy: viewerId }
            },
            { new: true }
        );
        
        res.status(200).json({
            success: true,
            message: 'Like count incremented successfully',
            data: { 
                likes: updatedGallery.likes,
                alreadyLiked: false
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to increment like count',
            error: error.message
        });
    }
};

// Increment share count for a gallery item
export const incrementGalleryShare = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Handle both JSON body and query parameters
        let viewerId = req.body?.viewerId;
        if (!viewerId && req.query?.viewerId) {
            viewerId = req.query.viewerId;
        }
        
        if (!viewerId) {
            return res.status(400).json({
                success: false,
                message: 'Viewer ID is required',
                receivedBody: req.body,
                receivedQuery: req.query,
                contentType: req.get('Content-Type'),
                bodyKeys: req.body ? Object.keys(req.body) : 'no body',
                queryKeys: req.query ? Object.keys(req.query) : 'no query'
            });
        }
        
        const gallery = await galleryModel.findById(id);
        
        if (!gallery) {
            return res.status(404).json({
                success: false,
                message: 'Gallery not found'
            });
        }
        
        // Check if this viewer has already shared this gallery
        if (gallery.sharedBy && gallery.sharedBy.includes(viewerId)) {
            return res.status(200).json({
                success: true,
                message: 'Gallery already shared by this viewer',
                data: { 
                    shares: gallery.shares,
                    alreadyShared: true
                }
            });
        }
        
        // Add viewer to sharedBy array and increment share count
        const updatedGallery = await galleryModel.findByIdAndUpdate(
            id,
            { 
                $inc: { shares: 1 },
                $addToSet: { sharedBy: viewerId }
            },
            { new: true }
        );
        
        res.status(200).json({
            success: true,
            message: 'Share count incremented successfully',
            data: { 
                shares: updatedGallery.shares,
                alreadyShared: false
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to increment share count',
            error: error.message
        });
    }
};

// Export upload middleware for this controller
export const uploadGalleryImage = uploadFields([
    { name: 'image', maxCount: 1 },
    { name: 'images', maxCount: 5 },
    { name: 'video', maxCount: 1 }
], 'gallery', true);
export const handleGalleryUploadError = handleUploadError;