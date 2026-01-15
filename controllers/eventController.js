import eventModel from '../models/eventModel.js';
import mongoose from 'mongoose';

import { uploadSingle, uploadMultiple, uploadFields, handleUploadError, getImagePath, setCollectionName } from '../middleware/imageUpload.js';
import upload from '../middleware/imageUpload.js';
import { deleteImage } from '../utils/imageUtils.js';
import { findContentBySlug, getLocalizedText, createSlug } from '../utils/slugUtils.js';
export const getAllEvents = async (req, res) => {
    try {
        // Pagination
        const page = Math.max(parseInt(req.query.page) || 1, 1);
        const limit = Math.max(parseInt(req.query.limit) || 20, 1);
        const skip = (page - 1) * limit;

        // Filters from query
        const {
            status = 'all',
            search = '',
            category = 'all',
            featured = 'all',
            startDate = '',
            endDate = ''
        } = req.query;

        // Build query
        const query = {};

        // Status filter
        if (status && status !== 'all') {
            if (status === 'upcoming') {
                query.$or = [
                    { status: 'upcoming' },
                    { status: 'ongoing' },
                    { eventDate: { $gte: new Date() }, status: { $ne: 'past' } }
                ];
            } else if (status === 'past') {
                query.$or = [
                    { status: 'past' },
                    { eventDate: { $lt: new Date() }, status: { $ne: 'upcoming' } }
                ];
            } else {
                // exact match for provided status (e.g., ongoing, cancelled)
                query.status = status;
            }
        }

        // Featured filter
        if (featured && featured !== 'all') {
            if (featured === 'true' || featured === true) query.featured = true;
            else if (featured === 'false' || featured === false) query.featured = false;
        }

        // Category filter maps to eventType (multi-lingual)
        if (category && category !== 'all') {
            const catRegex = new RegExp(category, 'i');
            query.$or = (query.$or || []).concat([
                { 'eventType.en': { $regex: catRegex } },
                { 'eventType.per': { $regex: catRegex } },
                { 'eventType.ps': { $regex: catRegex } }
            ]);
        }

        // Date range filter
        const dateRange = {};
        if (startDate) {
            const sd = new Date(startDate);
            if (!isNaN(sd)) dateRange.$gte = sd;
        }
        if (endDate) {
            // include end of day
            const ed = new Date(endDate);
            if (!isNaN(ed)) ed.setHours(23, 59, 59, 999);
            if (!isNaN(ed)) dateRange.$lte = ed;
        }
        if (Object.keys(dateRange).length) {
            const dateOr = [
                { eventDate: dateRange },
                { endDate: dateRange },
                { startTime: dateRange },
                { endTime: dateRange }
            ];
            query.$or = (query.$or || []).concat(dateOr);
        }

        // Text search across key fields
        if (search && String(search).trim() !== '') {
            const escaped = String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regex = new RegExp(escaped, 'i');
            const searchOr = [
                { 'title.en': { $regex: regex } },
                { 'title.per': { $regex: regex } },
                { 'title.ps': { $regex: regex } },
                { 'description.en': { $regex: regex } },
                { 'description.per': { $regex: regex } },
                { 'description.ps': { $regex: regex } },
                { 'location.en': { $regex: regex } },
                { 'location.per': { $regex: regex } },
                { 'location.ps': { $regex: regex } },
                { 'organizeBy.en': { $regex: regex } },
                { 'organizeBy.per': { $regex: regex } },
                { 'organizeBy.ps': { $regex: regex } }
            ];
            query.$or = (query.$or || []).concat(searchOr);
        }

        // If $or got added but we also have other top-level filters, ensure they AND together
        // Mongo will AND top-level fields with $or automatically (implicit AND), so no special handling needed.

        // Count and fetch
        const totalItems = await eventModel.countDocuments(query);
        const totalPages = Math.ceil(totalItems / limit) || 0;

        const getEventData = await eventModel.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        return res.status(200).json({
            success: true,
            data: getEventData,
            pagination: {
                totalItems,
                totalPages,
                currentPage: page,
                itemsPerPage: limit,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1
            },
            message: 'Event data fetched successfully'
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'failed to fetch event from database',
            error: error.message
        });
    }
};

export const postEvent = async (req, res) => {
    try {
        // Handle image upload - support both 'image' and 'imageFile' field names
        let imageData = null;
        let imagesData = [];
        
        // Check for single file upload (backward compatibility)
        if (req.file) {
            imageData = {
                url: getImagePath('events', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }
        
        // Check for files from upload.any() - files come as an array
        if (req.files && Array.isArray(req.files) && req.files.length > 0) {
            // upload.any() puts all files in req.files as an array
            // Take the first file as the main image
            const firstFile = req.files[0];
            imageData = {
                url: getImagePath('events', firstFile.filename),
                filename: firstFile.filename,
                originalName: firstFile.originalname,
                size: firstFile.size,
                mimetype: firstFile.mimetype
            };
            // Remaining files go to images array
            if (req.files.length > 1) {
                imagesData = req.files.slice(1).map(file => ({
                    url: getImagePath('events', file.filename),
                    filename: file.filename,
                    originalName: file.originalname,
                    size: file.size,
                    mimetype: file.mimetype
                }));
            }
        } else if (req.files && !Array.isArray(req.files)) {
            // Handle object format (from uploadFields) - backward compatibility
            // Check for 'image' field first, then 'imageFile', then any other field
            const imageField = req.files['image'] || req.files['imageFile'] || 
                              Object.values(req.files).find(files => Array.isArray(files) && files.length > 0);
            if (imageField && Array.isArray(imageField) && imageField.length > 0) {
                const file = imageField[0];
                imageData = {
                            url: getImagePath('events', file.filename),
                            filename: file.filename,
                            originalName: file.originalname,
                            size: file.size,
                            mimetype: file.mimetype
                };
            }
        }

        // Parse the JSON data from the 'data' field
        let eventData = {};
        if (req.body.data) {
            try {
                eventData = JSON.parse(req.body.data);
            } catch (parseError) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid JSON data format',
                    error: parseError.message
                });
            }
        }
        
        // Debug logging
        console.log('Raw req.body:', req.body);
        console.log('Parsed eventData:', eventData);
        
        const {title, description, startTime, endTime, eventDate, endDate, isRepeating, repeatingPattern, fees, price, location, targetAudience, organizeBy, status, heroImage} = eventData;
        
        // Handle multi-language data
        const multiLangTitle = {
            en: title?.en || title || '',
            per: title?.per || '',
            ps: title?.ps || ''
        };
        
        const multiLangDescription = {
            en: description?.en || description || '',
            per: description?.per || '',
            ps: description?.ps || ''
        };
        
        const multiLangLocation = {
            en: location?.en || location || '',
            per: location?.per || '',
            ps: location?.ps || ''
        };
        
        const multiLangTargetAudience = {
            en: targetAudience?.en || targetAudience || 'General',
            per: targetAudience?.per || 'عمومی',
            ps: targetAudience?.ps || 'عمومي'
        };
        
        const multiLangOrganizeBy = {
            en: organizeBy?.en || organizeBy || '',
            per: organizeBy?.per || '',
            ps: organizeBy?.ps || ''
        };
        
        const eventInfo = new eventModel({
            title: multiLangTitle,
            description: multiLangDescription,
            startTime: startTime,
            endTime: endTime,
            eventDate: eventDate,
            endDate: endDate,
            isRepeating: isRepeating,
            repeatingPattern: repeatingPattern,
            fees: fees,
            price: price,
            location: multiLangLocation,
            targetAudience: multiLangTargetAudience,
            organizeBy: multiLangOrganizeBy,
            status: status || 'upcoming',
            heroImage: heroImage,
            // Add image data to model
            image: imageData,
            images: imagesData,
        });

    await eventInfo.save();
    console.log('Event saved successfully:', eventInfo);
    res.status(201).json({
        success: true,
        data: eventInfo,
        message: 'New event has been added successfully'
    });
    } catch(err) {
    console.error('Error saving event:', err);
    res.status(500).json({
        success: false,
        message: 'failed to add new event to the database',
        error: err.message
    });
    }
};

export const findEventOrSearch = async (req, res) => {
  try {
    const { param } = req.params;
    
    // First check if it's a valid MongoDB ObjectId
    if (mongoose.Types.ObjectId.isValid(param)) {
      const eventById = await eventModel.findById(param);
      if (eventById) {
        return res.status(200).json({
          success: true,
          message: 'Event found by ID',
          data: eventById
        });
      } else {
        return res.status(404).json({
          success: false,
          message: 'Event not found with the provided ID',
        });
      }
    }

    // Try to find by slug first
    try {
      const eventBySlug = await findContentBySlug(eventModel, param, 'title');
      
      if (eventBySlug) {
        return res.status(200).json({
          success: true,
          message: 'Event found by slug',
          data: eventBySlug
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
          { eventDate: { $gte: startOfDay, $lte: endOfDay } },
          { endDate: { $gte: startOfDay, $lte: endOfDay } },
          { startTime: { $gte: startOfDay, $lte: endOfDay } },
          { endTime: { $gte: startOfDay, $lte: endOfDay } }
        ]
      };
    }

    const escapedParam = param.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const searchRegex = new RegExp(escapedParam, 'i');

    const textSearchQuery = {
      $or: [
        { 'title.en': { $regex: searchRegex } },
        { 'title.per': { $regex: searchRegex } },
        { 'title.ps': { $regex: searchRegex } },
        { 'description.en': { $regex: searchRegex } },
        { 'description.per': { $regex: searchRegex } },
        { 'description.ps': { $regex: searchRegex } },
        { isRepeating: { $regex: searchRegex } },
        { repeatingPattern: { $regex: searchRegex } },
        { fees: { $regex: searchRegex } },
        { price: { $regex: searchRegex } },
        { 'location.en': { $regex: searchRegex } },
        { 'location.per': { $regex: searchRegex } },
        { 'location.ps': { $regex: searchRegex } },
        { 'targetAudience.en': { $regex: searchRegex } },
        { 'targetAudience.per': { $regex: searchRegex } },
        { 'targetAudience.ps': { $regex: searchRegex } },
        { 'organizeBy.en': { $regex: searchRegex } },
        { 'organizeBy.per': { $regex: searchRegex } },
        { 'organizeBy.ps': { $regex: searchRegex } }
      ]
    };

    const numericSearchQuery = {};
    if (!isNaN(param)) {
      const numericValue = Number(param);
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

    const searchResults = await eventModel.find(finalQuery);

    if (searchResults.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No results found for "${param}". Please check your search term.`,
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

// Simple status update function that bypasses validation
export const updateEventStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        // Validate status value
        const validStatuses = ['upcoming', 'ongoing', 'past'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status. Must be one of: upcoming, ongoing, past'
            });
        }
        
        // Update only the status field
        const updateData = await eventModel.findByIdAndUpdate(
            id, 
            { status: status }, 
            { new: true }
        );
        
        if (!updateData) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }
        
        res.status(200).json({
            success: true,
            data: updateData,
            message: 'Event status updated successfully'
        });
        
    } catch (error) {
        console.error('Error updating event status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update event status',
            error: error.message
        });
    }
};

export const updateEvent = async (req, res) => {
    try {
        const {id} = req.params;
        
        // Get existing data first
        const existingData = await eventModel.findById(id);
        if (!existingData) {
            return res.status(404).json({
                success: false,
                message: 'Event data not found for update'
            });
        }

        // Handle image upload - support both 'image' and 'imageFile' field names
        let imageData = null;
        let imagesData = [];
        
        // Check for single file upload (backward compatibility)
        if (req.file) {
            // Delete old image if it exists
            if (existingData.image && existingData.image.url) {
                deleteImage(existingData.image.url);
            }
            
            imageData = {
                url: getImagePath('events', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }
        
        // Check for files from upload.any() - files come as an array
        if (req.files && Array.isArray(req.files) && req.files.length > 0) {
            // Delete old image if it exists
            if (existingData.image && existingData.image.url) {
                deleteImage(existingData.image.url);
            }
            // Delete old images if they exist
            if (existingData.images && Array.isArray(existingData.images)) {
                existingData.images.forEach(img => {
                    if (img.url) deleteImage(img.url);
                });
            }
            
            // upload.any() puts all files in req.files as an array
            // Take the first file as the main image
            const firstFile = req.files[0];
            imageData = {
                url: getImagePath('events', firstFile.filename),
                filename: firstFile.filename,
                originalName: firstFile.originalname,
                size: firstFile.size,
                mimetype: firstFile.mimetype
            };
            // Remaining files go to images array
            if (req.files.length > 1) {
                imagesData = req.files.slice(1).map(file => ({
                    url: getImagePath('events', file.filename),
                    filename: file.filename,
                    originalName: file.originalname,
                    size: file.size,
                    mimetype: file.mimetype
                }));
            }
        } else if (req.files && !Array.isArray(req.files)) {
            // Handle object format (from uploadFields) - backward compatibility
            // Delete old images if they exist
            if (existingData.images && Array.isArray(existingData.images)) {
                existingData.images.forEach(img => {
                    if (img.url) deleteImage(img.url);
                });
            }
            // Check for 'image' field first, then 'imageFile', then any other field
            const imageField = req.files['image'] || req.files['imageFile'] || 
                              Object.values(req.files).find(files => Array.isArray(files) && files.length > 0);
            if (imageField && Array.isArray(imageField) && imageField.length > 0) {
                // Delete old image if it exists
                if (existingData.image && existingData.image.url) {
                    deleteImage(existingData.image.url);
                }
                const file = imageField[0];
                imageData = {
                    url: getImagePath('events', file.filename),
                    filename: file.filename,
                    originalName: file.originalname,
                    size: file.size,
                    mimetype: file.mimetype
                };
            }
        }

        // Parse the JSON data from the 'data' field
        let updateRow = {};
        if (req.body.data) {
            try {
                updateRow = JSON.parse(req.body.data);
            } catch (parseError) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid JSON data format',
                    error: parseError.message
                });
            }
        } else {
            updateRow = req.body;
        }
        
        // Update image data if new images were uploaded
        if (imageData) {
            updateRow.image = imageData;
        }
        if (imagesData.length > 0) {
            updateRow.images = imagesData;
        }

        const updateData = await eventModel.findByIdAndUpdate(id, updateRow, { new: true });

        res.status(200).json({
            success: true,
            data: updateData,
            message: 'Event has been updated successfully'
        });

    }
    catch(err)
    {
        res.status(500).json({
            success: false,
            message: 'failed to update your record',
            error: err.message
        });
    }
};
export const deleteevent = async (req, res) => {
    try {
        const {id} = req.params;
        
        // Get existing data to check for images
        const existingData = await eventModel.findById(id);
        if (!existingData) {
            return res.status(404).json({
                success: false,
                message: 'event data not found for deletion'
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

        const deleteData = await eventModel.findByIdAndDelete(id);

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
// Increment view count for an event
export const incrementEventView = async (req, res) => {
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
        
        const event = await eventModel.findById(id);
        
        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }
        
        // For views, always increment the count (unlimited views per viewer)
        // Add viewer to viewedBy array and increment view count
        const updatedEvent = await eventModel.findByIdAndUpdate(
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
                views: updatedEvent.views,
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

// Increment like count for an event
export const incrementEventLike = async (req, res) => {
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
        
        const event = await eventModel.findById(id);
        
        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }
        
        // Check if this viewer has already liked this event
        if (event.likedBy && event.likedBy.includes(viewerId)) {
            return res.status(200).json({
                success: true,
                message: 'Event already liked by this viewer',
                data: { 
                    likes: event.likes,
                    alreadyLiked: true
                }
            });
        }
        
        // Add viewer to likedBy array and increment like count
        const updatedEvent = await eventModel.findByIdAndUpdate(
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
                likes: updatedEvent.likes,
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

// Increment share count for an event
export const incrementEventShare = async (req, res) => {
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
        
        const event = await eventModel.findById(id);
        
        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }
        
        // Check if this viewer has already shared this event
        if (event.sharedBy && event.sharedBy.includes(viewerId)) {
            return res.status(200).json({
                success: true,
                message: 'Event already shared by this viewer',
                data: { 
                    shares: event.shares,
                    alreadyShared: true
                }
            });
        }
        
        // Add viewer to sharedBy array and increment share count
        const updatedEvent = await eventModel.findByIdAndUpdate(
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
                shares: updatedEvent.shares,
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
// Accept any field name for maximum compatibility with admin panel
// Use upload.any() to accept files from any field name (image, imageFile, etc.)
export const uploadEventsImage = [
  setCollectionName('events'),
  upload.any() // Accept any field name - handles 'image', 'imageFile', or any other name
];
export const handleEventsUploadError = handleUploadError;