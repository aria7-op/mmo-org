import galleryModel from "../models/galleryModel.js";
import mongoose from "mongoose";

import { uploadSingle, uploadMultiple, uploadFields, handleUploadError, getImagePath } from '../middleware/imageUpload.js';
import { deleteImage } from '../utils/imageUtils.js';
import { findContentBySlug, getLocalizedText, createSlug } from '../utils/slugUtils.js';
export const getAllGallery = async (req, res) => {
    try{
        const getGalleryData = await galleryModel.find({});
        
        // Ensure video field is included even if null
        const processedData = getGalleryData.map(item => {
            const itemObj = item.toObject ? item.toObject() : item;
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
            knownDate,
            knownBy,
            currentLocation,
            floor,
            shelf,
            heroImage,
            mediaType,
            videoExternalUrl
        } = galleryData;
        
        const doc = new galleryModel({
            title: normalizeML(title),
            type: normalizeML(type),
            description: normalizeML(description),
            knownDate,
            knownBy: normalizeML(knownBy),
            currentLocation: normalizeML(currentLocation),
            floor: normalizeML(floor),
            shelf: normalizeML(shelf),
            heroImage,
            mediaType: (mediaType === 'video' || videoData || videoExternalUrl) ? 'video' : 'image',
            image: imageData,
            video: videoData || (videoExternalUrl ? { externalUrl: videoExternalUrl } : null),
            images: imagesData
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
            const updateRow = {
                ...galleryData,
                title: normalizeML(galleryData.title),
                type: normalizeML(galleryData.type),
                description: normalizeML(galleryData.description),
                knownBy: normalizeML(galleryData.knownBy),
                currentLocation: normalizeML(galleryData.currentLocation),
                floor: normalizeML(galleryData.floor),
                shelf: normalizeML(galleryData.shelf),
                mediaType: mediaType || (videoData ? 'video' : 'image'),
                image: imageData,
                video: videoData,
                images: imagesData
            };
            const updateData = await galleryModel.findByIdAndUpdate(id, updateRow, { new: true });
            return res.status(200).json({ success: true, data: updateData, message: 'Gallery item updated successfully' });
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