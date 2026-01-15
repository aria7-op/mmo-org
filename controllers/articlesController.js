import articleModel from '../models/articlesModel.js';
import mongoose from 'mongoose';

import { uploadSingle, uploadMultiple, uploadFields, handleUploadError, getImagePath } from '../middleware/imageUpload.js';
import { deleteImage } from '../utils/imageUtils.js';
import { findContentBySlug, getLocalizedText, createSlug } from '../utils/slugUtils.js';
export const getAllArticle = async (req, res) => {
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
        
        // Status filter
        if (status && status !== 'all') {
            // Database stores status as capitalized (Published, Draft, Archived)
            const capitalizedStatus = status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
            filter.status = capitalizedStatus;
            console.log('Status filter applied:', { original: status, capitalized: capitalizedStatus, filter });
        }
        
        // Category filter
        if (category && category !== 'all') {
            filter.category = category;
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
            filter.$or = [
                { 'title.en': { $regex: search, $options: 'i' } },
                { 'title.dr': { $regex: search, $options: 'i' } },
                { 'title.ps': { $regex: search, $options: 'i' } },
                { 'content.en': { $regex: search, $options: 'i' } },
                { 'content.dr': { $regex: search, $options: 'i' } },
                { 'content.ps': { $regex: search, $options: 'i' } },
                { 'summary.en': { $regex: search, $options: 'i' } },
                { 'summary.dr': { $regex: search, $options: 'i' } },
                { 'summary.ps': { $regex: search, $options: 'i' } }
            ];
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
        const [articles, totalCount] = await Promise.all([
            articleModel.find(filter)
                .sort(sortOptions)
                .skip(skip)
                .limit(limitNum)
                .exec(),
            articleModel.countDocuments(filter)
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

        res.status(200).json({
            success: true,
            data: articles,
            pagination,
            message: 'Articles data fetched successfully'
        });
    } 
    catch(error){
        console.error('Error in getAllArticle:', error);
        res.status(500).json({
            success: false,
            message: 'failed to fetch article from database'
        });
    }
};

// New endpoint for published articles only (for frontend)
export const getPublishedArticles = async (req, res) => {
    try{
        // Fetch only published articles for frontend display
        const getArticlesData = await articleModel.find({ status: 'published' });
        res.status(200).json({
            success: true,
            data: getArticlesData,
            message: 'Published articles data fetched successfully'
        });
    } 
    catch(error){
        res.status(500).json({
            success: false,
            message: 'failed to fetch published articles from database'
        });
    }
};

export const postArticle = async (req, res) => {
    try {
        // Handle image upload
        let imageData = null;
        let imagesData = [];
        
        if (req.file) {
            imageData = {
                url: getImagePath('articles', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }
        
        if (req.files) {
            if (Array.isArray(req.files)) {
                imagesData = req.files.map(file => ({
                    url: getImagePath('articles', file.filename),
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
                            url: getImagePath('articles', file.filename),
                            filename: file.filename,
                            originalName: file.originalname,
                            size: file.size,
                            mimetype: file.mimetype
                        }));
                    }
                });
            }
        }

        // Parse the data from FormData
        let articleData = {};
        if (req.body.data) {
            try {
                articleData = JSON.parse(req.body.data);
            } catch (error) {
                console.error('Error parsing article data:', error);
                return res.status(400).json({
                    success: false,
                    message: 'Invalid article data format'
                });
            }
        }

        const {
            title, 
            content, 
            abstract,
            authors,
            Author,
            publishDate, 
            publicationDate,
            publishBy, 
            category, 
            language,
            format,
            pages,
            featured,
            status,
            coverImage,
            imageGallery,
            heroImage
        } = articleData;
        
        // Handle multi-language data
        const multiLangTitle = {
            en: title?.en || title || '',
            per: title?.per || '',
            ps: title?.ps || ''
        };
        
        const multiLangContent = {
            en: content?.en || content || '',
            per: content?.per || '',
            ps: content?.ps || ''
        };
        
        const multiLangAbstract = {
            en: abstract?.en || abstract || '',
            per: abstract?.per || '',
            ps: abstract?.ps || ''
        };
        
        // Handle multi-language authors
        const multiLangAuthors = {
            en: authors?.en || authors || '',
            per: authors?.per || '',
            ps: authors?.ps || ''
        };
        
        // Handle multi-language category
        const multiLangCategory = {
            en: category?.en || category || '',
            per: category?.per || '',
            ps: category?.ps || ''
        };
        
        const articleInfo = new articleModel({
            title: multiLangTitle,
            content: multiLangContent,
            abstract: multiLangAbstract,
            authors: multiLangAuthors,
            Author: Author,
            publishDate: publishDate,
            publicationDate: publicationDate,
            publishBy: publishBy,
            category: multiLangCategory,
            language: language || 'English',
            format: format || 'PDF',
            pages: pages ? parseInt(pages) : 0,
            featured: featured === 'true' || featured === true,
            status: status || 'published',
            downloads: 0,
            views: 0,
            coverImage: coverImage,
            imageGallery: imageGallery,
            heroImage: heroImage,
            // Add image data to model
            image: imageData,
            images: imagesData
        });

    await articleInfo.save();
    res.status(201).json({
        success: true,
        message: 'New article has been added successfully'
    });
    } catch(err) {
    res.status(500).json({
        success: false,
        message: 'failed to add  new article to the database',
        error: err.message
    });
    }
};

export const findArticleOrSearch = async (req, res) => {
  try {
    const { param } = req.params;
    
    // First check if it's a valid MongoDB ObjectId
    if (mongoose.Types.ObjectId.isValid(param)) {
      const articleById = await articleModel.findById(param);
      if (articleById) {
        return res.status(200).json({
          success: true,
          message: 'Article found by ID',
          data: articleById
        });
      } else {
        return res.status(404).json({
          success: false,
          message: 'Article not found with the provided ID',
        });
      }
    }

    // Try to find by slug first
    try {
      const articleBySlug = await findContentBySlug(articleModel, param, 'title');
      
      if (articleBySlug) {
        return res.status(200).json({
          success: true,
          message: 'Article found by slug',
          data: articleBySlug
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
          { publishDate: { $gte: startOfDay, $lte: endOfDay } },
          { createdAt: { $gte: startOfDay, $lte: endOfDay } },
          { updatedAt: { $gte: startOfDay, $lte: endOfDay } }
        ]
      };
    }

    const escapedParam = param.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const searchRegex = new RegExp(escapedParam, 'i');

    const textSearchQuery = {
      $and: [
        { status: "published" }, // Only search within published articles
        {
          $or: [
            { 'title.en': { $regex: searchRegex } },
            { 'title.per': { $regex: searchRegex } },
            { 'title.ps': { $regex: searchRegex } },
            { 'content.en': { $regex: searchRegex } },
            { 'content.per': { $regex: searchRegex } },
            { 'content.ps': { $regex: searchRegex } },
            { 'abstract.en': { $regex: searchRegex } },
            { 'abstract.per': { $regex: searchRegex } },
            { 'abstract.ps': { $regex: searchRegex } },
            { publishBy: { $regex: searchRegex } },
            { Author: { $regex: searchRegex } },
            { 'authors.en': { $regex: searchRegex } },
            { 'authors.per': { $regex: searchRegex } },
            { 'authors.ps': { $regex: searchRegex } },
            { 'category.en': { $regex: searchRegex } },
            { 'category.per': { $regex: searchRegex } },
            { 'category.ps': { $regex: searchRegex } },
            { language: { $regex: searchRegex } },
            { format: { $regex: searchRegex } }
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
            { status: "published" },
            dateSearch
          ]
        };
      } else {
        finalQuery = {
          $and: [
            { status: "published" },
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

    const searchResults = await articleModel.find(finalQuery);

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
export const updateArticleStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        // Validate status value
        const validStatuses = ['published', 'draft', 'review', 'archived'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status. Must be one of: published, draft, review, archived'
            });
        }
        
        // Update only the status field
        const updateData = await articleModel.findByIdAndUpdate(
            id, 
            { status: status }, 
            { new: true }
        );
        
        if (!updateData) {
            return res.status(404).json({
                success: false,
                message: 'Article not found'
            });
        }
        
        res.status(200).json({
            success: true,
            data: updateData,
            message: 'Article status updated successfully'
        });
        
    } catch (error) {
        console.error('Error updating article status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update article status',
            error: error.message
        });
    }
};

export const updateArticle = async (req, res) => {
    try {
        const {id} = req.params;
        
        // Get existing data first
        const existingData = await articleModel.findById(id);
        if (!existingData) {
            return res.status(404).json({
                success: false,
                message: 'Article data not found for update'
            });
        }

        // Handle image upload
        let imageData = null;
        let imagesData = [];
        
        if (req.file) {
            // Delete old image if it exists
            if (existingData.image && existingData.image.url) {
                deleteImage(existingData.image.url);
            }
            
            imageData = {
                url: getImagePath('articles', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }
        
        if (req.files) {
            // Delete old images if they exist
            if (existingData.images && Array.isArray(existingData.images)) {
                existingData.images.forEach(img => {
                    if (img.url) deleteImage(img.url);
                });
            }
            
            if (Array.isArray(req.files)) {
                imagesData = req.files.map(file => ({
                    url: getImagePath('articles', file.filename),
                    filename: file.filename,
                    originalName: file.originalname,
                    size: file.size,
                    mimetype: file.mimetype
                }));
            }
        }

        // Parse the data from FormData
        let articleData = {};
        if (req.body.data) {
            try {
                articleData = JSON.parse(req.body.data);
            } catch (error) {
                console.error('Error parsing article data:', error);
                return res.status(400).json({
                    success: false,
                    message: 'Invalid article data format'
                });
            }
        }

        const {
            title, 
            content, 
            abstract,
            authors,
            Author,
            publishDate, 
            publicationDate,
            publishBy, 
            category, 
            language,
            format,
            pages,
            featured,
            status,
            coverImage,
            imageGallery,
            heroImage
        } = articleData;
        
        // Handle multi-language data
        const multiLangTitle = {
            en: title?.en || title || '',
            per: title?.per || '',
            ps: title?.ps || ''
        };
        
        const multiLangContent = {
            en: content?.en || content || '',
            per: content?.per || '',
            ps: content?.ps || ''
        };
        
        const multiLangAbstract = {
            en: abstract?.en || abstract || '',
            per: abstract?.per || '',
            ps: abstract?.ps || ''
        };

        // Handle multi-language authors for update
        const multiLangAuthors = authors ? {
            en: authors?.en || authors || '',
            per: authors?.per || '',
            ps: authors?.ps || ''
        } : undefined;
        
        // Handle multi-language category for update
        const multiLangCategory = category ? {
            en: category?.en || category || '',
            per: category?.per || '',
            ps: category?.ps || ''
        } : undefined;
        
        const updateRow = {
            title: multiLangTitle,
            content: multiLangContent,
            abstract: multiLangAbstract,
            authors: multiLangAuthors,
            Author,
            publishDate,
            publicationDate,
            publishBy,
            category: multiLangCategory,
            language,
            format,
            pages: pages ? parseInt(pages) : undefined,
            featured: featured === 'true' || featured === true,
            status,
            coverImage,
            imageGallery
        };
        
        // Remove undefined values
        Object.keys(updateRow).forEach(key => {
            if (updateRow[key] === undefined) {
                delete updateRow[key];
            }
        });
        
        // Update image data if new images were uploaded
        if (imageData) {
            updateRow.image = imageData;
        }
        if (imagesData.length > 0) {
            updateRow.images = imagesData;
        }

        const updateData = await articleModel.findByIdAndUpdate(id, updateRow, { new: true });

        res.status(200).json({
            success: true,
            data: updateData,
            message: 'Article has been updated successfully'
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
export const deletearticles = async (req, res) => {
    try {
        const {id} = req.params;
        
        // Get existing data to check for images
        const existingData = await articleModel.findById(id);
        if (!existingData) {
            return res.status(404).json({
                success: false,
                message: 'articles data not found for deletion'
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

        const deleteData = await articleModel.findByIdAndDelete(id);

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

// Increment view count for an article
export const incrementArticleView = async (req, res) => {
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
        
        const article = await articleModel.findById(id);
        
        if (!article) {
            return res.status(404).json({
                success: false,
                message: 'Article not found'
            });
        }
        
        // For views, always increment the count (unlimited views per viewer)
        // Add viewer to viewedBy array and increment view count
        const updatedArticle = await articleModel.findByIdAndUpdate(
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
                views: updatedArticle.views,
                alreadyViewed: article.viewedBy && article.viewedBy.includes(viewerId)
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

// Increment like count for an article
export const incrementArticleLike = async (req, res) => {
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
        
        const article = await articleModel.findById(id);
        
        if (!article) {
            return res.status(404).json({
                success: false,
                message: 'Article not found'
            });
        }
        
        // Check if this viewer has already liked this article
        if (article.likedBy && article.likedBy.includes(viewerId)) {
            return res.status(200).json({
                success: true,
                message: 'Article already liked by this viewer',
                data: { 
                    likes: article.likes,
                    alreadyLiked: true
                }
            });
        }
        
        // Add viewer to likedBy array and increment like count
        const updatedArticle = await articleModel.findByIdAndUpdate(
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
                likes: updatedArticle.likes,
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

// Increment share count for an article
export const incrementArticleShare = async (req, res) => {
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
        
        const article = await articleModel.findById(id);
        
        if (!article) {
            return res.status(404).json({
                success: false,
                message: 'Article not found'
            });
        }
        
        // Check if this viewer has already shared this article
        if (article.sharedBy && article.sharedBy.includes(viewerId)) {
            return res.status(200).json({
                success: true,
                message: 'Article already shared by this viewer',
                data: { 
                    shares: article.shares,
                    alreadyShared: true
                }
            });
        }
        
        // Add viewer to sharedBy array and increment share count
        const updatedArticle = await articleModel.findByIdAndUpdate(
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
                shares: updatedArticle.shares,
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
export const uploadArticleImage = uploadSingle('image', 'articles');
export const handleArticleUploadError = handleUploadError;