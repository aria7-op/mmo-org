import newsModel from "../models/newsModel.js";
import mongoose from "mongoose";

import { uploadSingle, uploadMultiple, uploadFields, handleUploadError, getImagePath } from '../middleware/imageUpload.js';
import { deleteImage } from '../utils/imageUtils.js';
import { findContentBySlug, getLocalizedText, createSlug } from '../utils/slugUtils.js';

// Simple status update function that bypasses validation
export const updateNewsStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        console.log('🔄 updateNewsStatus called with:', { id, status });
        
        // Update only the status field
        const updateData = await newsModel.findByIdAndUpdate(
            id, 
            { status: status }, 
            { new: true }
        );
        
        console.log('📊 Database update result:', updateData ? 'SUCCESS' : 'NOT FOUND');
        console.log('📊 Updated item status:', updateData?.status);
        
        if (!updateData) {
            return res.status(404).json({
                success: false,
                message: 'News item not found'
            });
        }
        
        res.status(200).json({
            success: true,
            data: updateData,
            message: 'News item status updated successfully'
        });
        
    } catch (error) {
        console.error('Error updating news status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update news status',
            error: error.message
        });
    }
};
export const getAllNews = async(req, res) => {
    try{
        // Extract query parameters for filtering
        const {
            page = 1,
            limit = 20,
            status,
            search,
            category,
            featured,
            startDate,
            endDate,
            ageGroup,
            sortBy = 'createdAt',
            sortOrder = 'desc'
        } = req.query;

        // Build filter object
        let filter = {};
        let orConditions = [];
        
        // Status filter
        if (status && status !== 'all') {
            // Database stores status as capitalized (Published, Draft, Archived)
            const capitalizedStatus = status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
            filter.status = capitalizedStatus;
            console.log('Status filter applied:', { original: status, capitalized: capitalizedStatus, filter });
        }
        
        // Category filter
        if (category && category !== 'all') {
            const capitalizedCategory = category.charAt(0).toUpperCase() + category.slice(1).toLowerCase();
            orConditions.push(
                { 'category.en': capitalizedCategory },
                { 'category.per': capitalizedCategory },
                { 'category.ps': capitalizedCategory }
            );
            console.log('Category filter applied:', { original: category, capitalized: capitalizedCategory });
        }
        
        // Featured filter
        if (featured === 'true') {
            filter.featured = true;
        } else if (featured === 'false') {
            filter.featured = false;
        }
        
        // Age group filter
        if (ageGroup && ageGroup !== 'all') {
            filter.targetAgeGroup = ageGroup;
        }
        
        // Date range filter
        if (startDate || endDate) {
            filter.createdAt = {};
            if (startDate) {
                filter.createdAt.$gte = new Date(startDate);
            }
            if (endDate) {
                filter.createdAt.$lte = new Date(endDate);
            }
        }
        
        // Search filter (search in title and content)
        if (search) {
            orConditions.push(
                { 'title.en': { $regex: search, $options: 'i' } },
                { 'title.dr': { $regex: search, $options: 'i' } },
                { 'title.ps': { $regex: search, $options: 'i' } },
                { 'content.en': { $regex: search, $options: 'i' } },
                { 'content.dr': { $regex: search, $options: 'i' } },
                { 'content.ps': { $regex: search, $options: 'i' } },
                { 'summary.en': { $regex: search, $options: 'i' } },
                { 'summary.dr': { $regex: search, $options: 'i' } },
                { 'summary.ps': { $regex: search, $options: 'i' } }
            );
        }

        // Apply OR conditions if any exist
        if (orConditions.length > 0) {
            filter.$or = orConditions;
        }

        // Pagination
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        // Sort options
        const sortOptions = {};
        sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

        // Execute query with pagination
        console.log('Final filter object:', JSON.stringify(filter, null, 2));
        const [news, totalCount] = await Promise.all([
            newsModel.find(filter)
                .sort(sortOptions)
                .skip(skip)
                .limit(limitNum)
                .exec(),
            newsModel.countDocuments(filter)
        ]);

        // Calculate pagination info
        const totalPages = Math.ceil(totalCount / limitNum);
        const pagination = {
            current: pageNum,
            pages: totalPages,
            total: totalCount,
            limit: limitNum,
            hasNext: pageNum < totalPages,
            hasPrev: pageNum > 1
        };

        console.log('Fetched news from database:', JSON.stringify(news, null, 2));
        
        res.status(200).json({
            success: true,
            data: news,
            pagination,
            message: 'News data fetched successfully'
        });
    }
    catch(err)
    {
        console.error('Error in getAllNews:', err);
        res.status(500).json({
            success: false,
            message: 'failed to fetch news data',
            error: err.message
        });
    }
};

export const postNews = async (req, res) => {
    try
    {
        // Parse the data from FormData
        let newsData = {};
        if (req.body.data) {
            try {
                newsData = JSON.parse(req.body.data);
            } catch (error) {
                console.error('Error parsing news data:', error);
                return res.status(400).json({
                    success: false,
                    message: 'Invalid news data format'
                });
            }
        }

        const {title, summary, content, image, category, author, publishedBy, publishedDate, status, document_url, heroImage} = newsData;
        // Normalize multilingual fields
        const multiLangTitle = {
            en: title?.en || title || '',
            per: title?.per || '',
            ps: title?.ps || ''
        };
        const multiLangSummary = {
            en: summary?.en || summary || '',
            per: summary?.per || '',
            ps: summary?.ps || ''
        };
        const multiLangContent = {
            en: content?.en || content || '',
            per: content?.per || '',
            ps: content?.ps || ''
        };
        const multiLangCategory = {
            en: category?.en || category || '',
            per: category?.per || '',
            ps: category?.ps || ''
        };
        const multiLangAuthor = {
            en: author?.en || author || '',
            per: author?.per || '',
            ps: author?.ps || ''
        };
        const multiLangPublishedBy = {
            en: publishedBy?.en || publishedBy || '',
            per: publishedBy?.per || '',
            ps: publishedBy?.ps || ''
        };
        
        // Handle image upload
        let imageData = null;
        let imagesData = [];
        
        if (req.file) {
            imageData = {
                url: getImagePath('news', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }
        
        if (req.files) {
            if (Array.isArray(req.files)) {
                imagesData = req.files.map(file => ({
                    url: getImagePath('news', file.filename),
                    filename: file.filename,
                    originalName: file.originalname,
                    size: file.size,
                    mimetype: file.mimetype
                }));
            } else {
                // Handle multiple fields
                Object.keys(req.files).forEach(fieldName => {
                    const files = req.files[fieldName];
                    if (Array.isArray(files)) {
                        imagesData = files.map(file => ({
                            url: getImagePath('news', file.filename),
                            filename: file.filename,
                            originalName: file.originalname,
                            size: file.size,
                            mimetype: file.mimetype
                        }));
                    }
                });
            }
        }
        
        // Generate slug from title
        const slug = createSlug(multiLangTitle.en || multiLangTitle.per || multiLangTitle.ps || 'news');
        
        const news = new newsModel({
            title: multiLangTitle,
            summary: multiLangSummary, 
            content: multiLangContent,
            category: multiLangCategory,
            author: multiLangAuthor,
            publishedBy: multiLangPublishedBy,
            publishedDate: publishedDate, 
            status: status,
            document_url: document_url,
            slug: slug,
            heroImage: heroImage,
            // Add image data to model
            image: imageData,
            images: imagesData,
        });
        await news.save();
        res.status(201).json({
            success: true,
            message: 'News has been added successfully',
            data: news
        });
    }
    catch(err)
    {
        res.status(500).json({
            success: false,
            message: 'failed to add news',
            error: err.message
        });
    }
};

export const findNewsOrSearch = async (req, res) => {
  try {
    const { param } = req.params;
    
    // First check if it's a valid MongoDB ObjectId
    if (mongoose.Types.ObjectId.isValid(param)) {
      const newsById = await newsModel.findById(param);
      if (newsById) {
        return res.status(200).json({
          success: true,
          message: 'News found by ID',
          data: newsById
        });
      } else {
        return res.status(404).json({
          success: false,
          message: 'News not found with the provided ID',
        });
      }
    }

    // Try to find by slug first
    try {
      const newsBySlug = await findContentBySlug(newsModel, param, 'title');
      
      if (newsBySlug) {
        return res.status(200).json({
          success: true,
          message: 'News found by slug',
          data: newsBySlug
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
          { publishedDate: { $gte: startOfDay, $lte: endOfDay } },
          { createdAt: { $gte: startOfDay, $lte: endOfDay } },
          { updatedAt: { $gte: startOfDay, $lte: endOfDay } }
        ]
      };
    }

    const escapedParam = param.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const searchRegex = new RegExp(escapedParam, 'i');

    const textSearchQuery = {
      $and: [
        { status: "Published" }, // Only search within published news
        {
          $or: [
            { 'title.en': { $regex: searchRegex } },
            { 'title.per': { $regex: searchRegex } },
            { 'title.ps': { $regex: searchRegex } },
            { 'summary.en': { $regex: searchRegex } },
            { 'summary.per': { $regex: searchRegex } },
            { 'summary.ps': { $regex: searchRegex } },
            { 'content.en': { $regex: searchRegex } },
            { 'content.per': { $regex: searchRegex } },
            { 'content.ps': { $regex: searchRegex } },
            { 'category.en': { $regex: searchRegex } },
            { 'category.per': { $regex: searchRegex } },
            { 'category.ps': { $regex: searchRegex } },
            { 'author.en': { $regex: searchRegex } },
            { 'author.per': { $regex: searchRegex } },
            { 'author.ps': { $regex: searchRegex } },
            { 'publishedBy.en': { $regex: searchRegex } },
            { 'publishedBy.per': { $regex: searchRegex } },
            { 'publishedBy.ps': { $regex: searchRegex } }
          ]
        }
      ]
    };

    let finalQuery = {};
    
    if (Object.keys(textSearchQuery.$and[1].$or).length > 0) {
      finalQuery = textSearchQuery;
    }

    if (dateSearch) {
      if (Object.keys(finalQuery).length === 0) {
        finalQuery = {
          $and: [
            { status: "Published" },
            dateSearch
          ]
        };
      } else {
        finalQuery = {
          $and: [
            { status: "Published" },
            {
              $or: [
                finalQuery,
                dateSearch
              ]
            }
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

    const searchResults = await newsModel.find(finalQuery);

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

export const updateNews = async (req, res) => {
    try{
        const {id} = req.params;
        
        // Parse the data from FormData
        let newsData = {};
        if (req.body.data) {
            try {
                newsData = JSON.parse(req.body.data);
            } catch (error) {
                console.error('Error parsing news data:', error);
                return res.status(400).json({
                    success: false,
                    message: 'Invalid news data format'
                });
            }
        } else {
            newsData = req.body;
        }
        // Normalize multilingual updates for known fields
        if (newsData.title) newsData.title = { en: newsData.title?.en || newsData.title || '', per: newsData.title?.per || '', ps: newsData.title?.ps || '' };
        if (newsData.summary) newsData.summary = { en: newsData.summary?.en || newsData.summary || '', per: newsData.summary?.per || '', ps: newsData.summary?.ps || '' };
        if (newsData.content) newsData.content = { en: newsData.content?.en || newsData.content || '', per: newsData.content?.per || '', ps: newsData.content?.ps || '' };
        if (newsData.category) newsData.category = { en: newsData.category?.en || newsData.category || '', per: newsData.category?.per || '', ps: newsData.category?.ps || '' };
        if (newsData.author) newsData.author = { en: newsData.author?.en || newsData.author || '', per: newsData.author?.per || '', ps: newsData.author?.ps || '' };
        if (newsData.publishedBy) newsData.publishedBy = { en: newsData.publishedBy?.en || newsData.publishedBy || '', per: newsData.publishedBy?.per || '', ps: newsData.publishedBy?.ps || '' };

        // Handle image upload for updates
        let imageData = null;
        let imagesData = [];
        
        if (req.file) {
            imageData = {
                url: getImagePath('news', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }
        
        if (req.files) {
            if (Array.isArray(req.files)) {
                imagesData = req.files.map(file => ({
                    url: getImagePath('news', file.filename),
                    filename: file.filename,
                    originalName: file.originalname,
                    size: file.size,
                    mimetype: file.mimetype
                }));
            } else {
                // Handle multiple fields
                Object.keys(req.files).forEach(fieldName => {
                    const files = req.files[fieldName];
                    if (Array.isArray(files)) {
                        imagesData = files.map(file => ({
                            url: getImagePath('news', file.filename),
                            filename: file.filename,
                            originalName: file.originalname,
                            size: file.size,
                            mimetype: file.mimetype
                        }));
                    }
                });
            }
        }

        // Add image data to update if provided
        if (imageData) {
            newsData.image = imageData;
        }
        if (imagesData.length > 0) {
            newsData.images = imagesData;
        }

        const updateNew = await newsModel.findByIdAndUpdate(id, newsData, { new: true });
        if(!updateNew){
            res.status(500).json({
                success: false,
                message: 'News data has not found for update',
                data: updateNew
            });
        }
        res.status(200).json({
            success: true,
            data: updateNew,
            message: 'News has been updated successfully'

        });
    }catch(err)
    {
        res.status(500).json({
        success: false,
        message: 'failed to update your News record',
        error: err.message
        });
    }
};
export const deletenews = async (req, res) => {
    try {
        const {id} = req.params;
        
        // Get existing data to check for images
        const existingData = await newsModel.findById(id);
        if (!existingData) {
            return res.status(404).json({
                success: false,
                message: 'news data not found for deletion'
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

        const deleteData = await newsModel.findByIdAndDelete(id);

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
// Increment view count for a news item
export const incrementNewsView = async (req, res) => {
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
        
        console.log('Incrementing view for news ID:', id, 'viewerId:', viewerId);
        
        const existingNews = await newsModel.findById(id);
        if (!existingNews) {
            return res.status(404).json({
                success: false,
                message: 'News not found'
            });
        }
        
        console.log('Existing news views:', existingNews.views);
        
        // For views, always increment the count (unlimited views per viewer)
        // Add viewer to viewedBy array and increment view count
        const news = await newsModel.findByIdAndUpdate(
            id,
            { 
                $inc: { views: 1 },
                $addToSet: { viewedBy: viewerId }
            },
            { new: true }
        );
        
        console.log('Updated news views:', news.views);
        
        res.status(200).json({
            success: true,
            message: 'View count incremented successfully',
            data: { 
                views: news.views,
                alreadyViewed: existingNews.viewedBy && existingNews.viewedBy.includes(viewerId)
            }
        });
    } catch (error) {
        console.error('Error incrementing view count:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to increment view count',
            error: error.message
        });
    }
};

// Increment like count for a news item
export const incrementNewsLike = async (req, res) => {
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
        
        console.log('Incrementing like for news ID:', id, 'viewerId:', viewerId);
        
        const existingNews = await newsModel.findById(id);
        if (!existingNews) {
            return res.status(404).json({
                success: false,
                message: 'News not found'
            });
        }
        
        console.log('Existing news likes:', existingNews.likes);
        
        // Check if this viewer has already liked this news
        if (existingNews.likedBy && existingNews.likedBy.includes(viewerId)) {
            return res.status(200).json({
                success: true,
                message: 'News already liked by this viewer',
                data: { 
                    likes: existingNews.likes,
                    alreadyLiked: true
                }
            });
        }
        
        // Add viewer to likedBy array and increment like count
        const news = await newsModel.findByIdAndUpdate(
            id,
            { 
                $inc: { likes: 1 },
                $addToSet: { likedBy: viewerId }
            },
            { new: true }
        );
        
        console.log('Updated news likes:', news.likes);
        
        res.status(200).json({
            success: true,
            message: 'Like count incremented successfully',
            data: { 
                likes: news.likes,
                alreadyLiked: false
            }
        });
    } catch (error) {
        console.error('Error incrementing like count:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to increment like count',
            error: error.message
        });
    }
};

// Increment share count for a news item
export const incrementNewsShare = async (req, res) => {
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
        
        console.log('Incrementing share for news ID:', id, 'viewerId:', viewerId);
        
        const existingNews = await newsModel.findById(id);
        if (!existingNews) {
            return res.status(404).json({
                success: false,
                message: 'News not found'
            });
        }
        
        console.log('Existing news shares:', existingNews.shares);
        
        // Check if this viewer has already shared this news
        if (existingNews.sharedBy && existingNews.sharedBy.includes(viewerId)) {
            return res.status(200).json({
                success: true,
                message: 'News already shared by this viewer',
                data: { 
                    shares: existingNews.shares,
                    alreadyShared: true
                }
            });
        }
        
        // Add viewer to sharedBy array and increment share count
        const news = await newsModel.findByIdAndUpdate(
            id,
            { 
                $inc: { shares: 1 },
                $addToSet: { sharedBy: viewerId }
            },
            { new: true }
        );
        
        console.log('Updated news shares:', news.shares);
        
        res.status(200).json({
            success: true,
            message: 'Share count incremented successfully',
            data: { 
                shares: news.shares,
                alreadyShared: false
            }
        });
    } catch (error) {
        console.error('Error incrementing share count:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to increment share count',
            error: error.message
        });
    }
};

// Export upload middleware for this controller
export const uploadNewsImage = uploadSingle('image', 'news');
export const handleNewsUploadError = handleUploadError;