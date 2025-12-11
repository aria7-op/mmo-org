import faqsModel from "../models/faqsModel.js";
import searchAnalyticsModel from "../models/searchAnalyticsModel.js";
import mongoose from "mongoose";

import { uploadSingle, uploadMultiple, uploadFields, handleUploadError, getImagePath } from '../middleware/imageUpload.js';
import { deleteImage } from '../utils/imageUtils.js';
import { findContentBySlug, getLocalizedText, createSlug } from '../utils/slugUtils.js';
export const getAllFaqs = async (req, res) => {
    try{
        const { category, featured, sortBy = 'priority', admin } = req.query;
        
        // Build query - for admin, show all FAQs regardless of isActive status
        // For frontend, show FAQs that are either active OR published (to handle status update issues)
        let query = {};
        if (admin !== 'true') {
            query.$or = [
                { isActive: true },
                { status: 'Published' },
                { status: 'published' }
            ];
        }
        
        if (category && category !== 'all') {
            query.category = category;
        }
        
        if (featured === 'true') {
            query.isFeatured = true;
        }
        
        // Build sort object
        let sort = {};
        switch (sortBy) {
            case 'popular':
                sort = { searchCount: -1, priority: -1 };
                break;
            case 'recent':
                sort = { createdAt: -1 };
                break;
            case 'priority':
            default:
                sort = { priority: -1, searchCount: -1 };
                break;
        }
        
        // Debug: Check total FAQs in database
        const totalFaqs = await faqsModel.countDocuments({});
        console.log('🔍 Total FAQs in database:', totalFaqs);
        
        // Debug: Check FAQs with different isActive statuses
        const activeFaqs = await faqsModel.countDocuments({ isActive: true });
        const inactiveFaqs = await faqsModel.countDocuments({ isActive: false });
        console.log('🔍 Active FAQs:', activeFaqs);
        console.log('🔍 Inactive FAQs:', inactiveFaqs);
        
        // Debug: Show query being used
        console.log('🔍 Query being used:', query);
        
        const getFaqsData = await faqsModel.find(query).sort(sort).populate('relatedFaqs', 'question.en question.per question.ps category');
        
        console.log('🔍 FAQs found with query:', getFaqsData.length);
        if (getFaqsData.length > 0) {
            console.log('🔍 First FAQ sample:', {
                id: getFaqsData[0]._id,
                status: getFaqsData[0].status,
                isActive: getFaqsData[0].isActive,
                question: getFaqsData[0].question?.en || getFaqsData[0].question
            });
        }
        
        res.status(200).json({
            success: true,
            data: getFaqsData,
            message: 'FAQs data fetched successfully',
            count: getFaqsData.length
        });
    } 
    catch(error){
        console.error('Error fetching FAQs:', error);
        res.status(500).json({
            success: false,
            message: 'failed to fetch FAQs from database',
            error: error.message
        });
    }
};

export const postFaqs = async (req, res) => {
    try {
        // Handle image upload
        let imageData = null;
        let imagesData = [];
        
        if (req.file) {
            imageData = {
                url: getImagePath('faqs', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }
        
        if (req.files) {
            if (Array.isArray(req.files)) {
                imagesData = req.files.map(file => ({
                    url: getImagePath('faqs', file.filename),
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
                            url: getImagePath('faqs', file.filename),
                            filename: file.filename,
                            originalName: file.originalname,
                            size: file.size,
                            mimetype: file.mimetype
                        }));
                    }
                });
            }
        }

        const {
            question, 
            answer, 
            category, 
            tags, 
            priority = 0, 
            isActive = true, 
            isFeatured = false,
            relatedFaqs = [],
            heroImage
        } = req.body;
        
        const faqsInfo = new faqsModel({
            question: question,
            answer: answer,
            category: category,
            tags: tags && typeof tags === 'object' && (tags.en || tags.per || tags.ps) 
                ? tags  // Already multilingual format
                : tags 
                    ? { en: Array.isArray(tags) ? tags : tags.split(',').map(tag => tag.trim()), per: [], ps: [] }  // Convert old format
                    : { en: [], per: [], ps: [] },  // Default empty
            priority: parseInt(priority),
            isActive: isActive === 'true' || isActive === true,
            isFeatured: isFeatured === 'true' || isFeatured === true,
            relatedFaqs: relatedFaqs,
            heroImage: heroImage,
            image: imageData,
        });

    await faqsInfo.save();
    res.status(201).json({
        success: true,
        message: 'New FAQs has been added successfully'
    });
    } catch(err) {
    res.status(500).json({
        success: false,
        message: 'failed to add new FAQs to the database',
        error: err.message
    });
    }
};

export const findFaqsOrSearch = async (req, res) => {
  try {
    const { param } = req.params;
    const { category = 'all' } = req.query;
    const userAgent = req.get('User-Agent');
    const ipAddress = req.ip || req.connection.remoteAddress;
    const sessionId = req.sessionID || req.headers['x-session-id'];
    
    // First check if it's a valid MongoDB ObjectId
    if (mongoose.Types.ObjectId.isValid(param)) {
      const faqsById = await faqsModel.findByIdAndUpdate(
        param, 
        { $inc: { viewCount: 1 } }, 
        { new: true }
      ).populate('relatedFaqs', 'question category');
      
      if (faqsById) {
        return res.status(200).json({
          success: true,
          message: 'FAQ found by ID',
          data: faqsById
        });
      } else {
        return res.status(404).json({
          success: false,
          message: 'FAQ not found with the provided ID',
        });
      }
    }

    // Try to find by slug first
    try {
      const faqBySlug = await findContentBySlug(faqsModel, param, 'question');
      
      if (faqBySlug) {
        // Increment view count for slug-based lookup
        await faqsModel.findByIdAndUpdate(faqBySlug._id, { $inc: { viewCount: 1 } });
        return res.status(200).json({
          success: true,
          message: 'FAQ found by slug',
          data: faqBySlug
        });
      }
    } catch (slugError) {
      console.log('Slug search error:', slugError);
      // Continue to regular search if slug search fails
    }

    // Handle text search
    const searchQuery = param.trim();
    if (!searchQuery) {
      return res.status(400).json({
        success: false,
        message: 'Search query cannot be empty',
      });
    }

    // Build search query
    let query = { 
      isActive: true,
      $text: { $search: searchQuery }
    };
    
    if (category && category !== 'all') {
      query.category = category;
    }

    // Execute search with text search and fallback to regex
    let searchResults = await faqsModel.find(query, { score: { $meta: 'textScore' } })
      .sort({ score: { $meta: 'textScore' }, priority: -1, searchCount: -1 })
      .populate('relatedFaqs', 'question.en question.per question.ps category');

    // If no results with text search, try regex search on multilingual fields
    if (searchResults.length === 0) {
      const escapedParam = searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const searchRegex = new RegExp(escapedParam, 'i');
      
      query = {
        isActive: true,
        $or: [
          { 'question.en': { $regex: searchRegex } },
          { 'question.per': { $regex: searchRegex } },
          { 'question.ps': { $regex: searchRegex } },
          { 'answer.en': { $regex: searchRegex } },
          { 'answer.per': { $regex: searchRegex } },
          { 'answer.ps': { $regex: searchRegex } },
          { tags: { $regex: searchRegex } },
          { category: { $regex: searchRegex } }
        ]
      };
      
      if (category && category !== 'all') {
        query.category = category;
      }
      
      searchResults = await faqsModel.find(query)
        .sort({ priority: -1, searchCount: -1 })
        .populate('relatedFaqs', 'question.en question.per question.ps category');
    }

    // Record search analytics
    try {
      await recordSearchAnalytics(searchQuery, searchResults.length, category, userAgent, ipAddress, sessionId);
    } catch (analyticsError) {
      console.error('Error recording search analytics:', analyticsError);
    }

    // Update search count for found FAQs
    if (searchResults.length > 0) {
      const faqIds = searchResults.map(faq => faq._id);
      await faqsModel.updateMany(
        { _id: { $in: faqIds } },
        { 
          $inc: { searchCount: 1 },
          $set: { lastSearched: new Date() }
        }
      );
    }

    res.status(200).json({
      success: true,
      message: `Search results for "${searchQuery}"`,
      count: searchResults.length,
      data: searchResults,
      query: searchQuery,
      category: category
    });

  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({
      success: false,
      message: 'An error occurred during the search',
      error: err.message,
    });
  }
};

// Helper function to record search analytics
const recordSearchAnalytics = async (query, resultsCount, category, userAgent, ipAddress, sessionId) => {
  try {
    const existingAnalytics = await searchAnalyticsModel.findOne({ 
      query: query.toLowerCase(),
      category: category
    });

    if (existingAnalytics) {
      await searchAnalyticsModel.updateOne(
        { _id: existingAnalytics._id },
        {
          $inc: { searchCount: 1 },
          $set: { 
            lastSearched: new Date(),
            resultsCount: resultsCount,
            noResultsFound: resultsCount === 0
          }
        }
      );
    } else {
      await searchAnalyticsModel.create({
        query: query.toLowerCase(),
        searchCount: 1,
        resultsCount: resultsCount,
        category: category,
        userAgent: userAgent,
        ipAddress: ipAddress,
        sessionId: sessionId,
        noResultsFound: resultsCount === 0
      });
    }
  } catch (error) {
    console.error('Error recording search analytics:', error);
  }
};

export const updateFaqs = async (req, res) => {
    try {
        const {id} = req.params;
        // Handle image upload
        let imageData = null;
        let imagesData = [];
        
        if (req.file) {
            // Delete old image if it exists
            if (existingData.image && existingData.image.url) {
                deleteImage(existingData.image.url);
            }
            
            imageData = {
                url: getImagePath('faqs', req.file.filename),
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
                    url: getImagePath('faqs', file.filename),
                    filename: file.filename,
                    originalName: file.originalname,
                    size: file.size,
                    mimetype: file.mimetype
                }));
            }
        }

        const updateRow = req.body;
        
        // Update image data 

        const updateData = await faqsModel.findByIdAndUpdate(id, updateRow);

        if(!updateData){
            res.status(404).json({
                success: false,
                message: 'FAQs data has not found for update'
            });
        }

        res.status(200).json({
            success: true,
            data: updateData,
            message: 'FAQs has been updated successfully'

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
export const deletefaqs = async (req, res) => {
    try {
        const {id} = req.params;
        
        // Get existing data to check for images
        const existingData = await faqsModel.findById(id);
        if (!existingData) {
            return res.status(404).json({
                success: false,
                message: 'faqs data not found for deletion'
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

        const deleteData = await faqsModel.findByIdAndDelete(id);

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
// Get popular search queries
export const getPopularSearches = async (req, res) => {
  try {
    const { limit = 10, category = 'all' } = req.query;
    
    let query = {};
    if (category !== 'all') {
      query.category = category;
    }
    
    const popularSearches = await searchAnalyticsModel
      .find(query)
      .sort({ searchCount: -1, lastSearched: -1 })
      .limit(parseInt(limit));
    
    res.status(200).json({
      success: true,
      data: popularSearches,
      message: 'Popular searches fetched successfully'
    });
  } catch (error) {
    console.error('Error fetching popular searches:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch popular searches',
      error: error.message
    });
  }
};

// Get search analytics
export const getSearchAnalytics = async (req, res) => {
  try {
    const { days = 30, category = 'all' } = req.query;
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));
    
    let query = { lastSearched: { $gte: startDate } };
    if (category !== 'all') {
      query.category = category;
    }
    
    const analytics = await searchAnalyticsModel
      .find(query)
      .sort({ searchCount: -1 });
    
    // Get summary statistics
    const totalSearches = analytics.reduce((sum, item) => sum + item.searchCount, 0);
    const uniqueQueries = analytics.length;
    const noResultsQueries = analytics.filter(item => item.noResultsFound).length;
    
    res.status(200).json({
      success: true,
      data: {
        analytics: analytics,
        summary: {
          totalSearches,
          uniqueQueries,
          noResultsQueries,
          period: `${days} days`
        }
      },
      message: 'Search analytics fetched successfully'
    });
  } catch (error) {
    console.error('Error fetching search analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch search analytics',
      error: error.message
    });
  }
};

// Get frequently asked questions (most searched)
export const getFrequentlyAskedQuestions = async (req, res) => {
  try {
    const { limit = 10, category = 'all' } = req.query;
    
    let query = { isActive: true };
    if (category !== 'all') {
      query.category = category;
    }
    
    const frequentFaqs = await faqsModel
      .find(query)
      .sort({ searchCount: -1, priority: -1 })
      .limit(parseInt(limit))
      .populate('relatedFaqs', 'question.en question.per question.ps category');
    
    res.status(200).json({
      success: true,
      data: frequentFaqs,
      message: 'Frequently asked questions fetched successfully'
    });
  } catch (error) {
    console.error('Error fetching frequent FAQs:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch frequent FAQs',
      error: error.message
    });
  }
};

// Rate FAQ helpfulness
export const rateFaqHelpfulness = async (req, res) => {
  try {
    const { id } = req.params;
    const { helpful } = req.body; // true or false
    
    if (typeof helpful !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'Helpful field must be boolean (true or false)'
      });
    }
    
    const updateField = helpful ? 'helpfulCount' : 'notHelpfulCount';
    
    const updatedFaq = await faqsModel.findByIdAndUpdate(
      id,
      { $inc: { [updateField]: 1 } },
      { new: true }
    );
    
    if (!updatedFaq) {
      return res.status(404).json({
        success: false,
        message: 'FAQ not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: updatedFaq,
      message: `FAQ marked as ${helpful ? 'helpful' : 'not helpful'}`
    });
  } catch (error) {
    console.error('Error rating FAQ:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to rate FAQ',
      error: error.message
    });
  }
};

// Export upload middleware for this controller
export const uploadFaqsImage = uploadSingle('image', 'faqs');
export const handleFaqsUploadError = handleUploadError;

// Simple status update function that bypasses validation
export const updateFaqsStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        console.log('🔄 updateFaqsStatus called with:', { id, status });
        
        // Determine isActive based on status (case-insensitive)
        const isActive = status?.toLowerCase() === 'published';
        
        console.log('🔍 Status comparison:', {
            originalStatus: status,
            lowerCaseStatus: status?.toLowerCase(),
            isActive: isActive
        });
        
        // Update both status and isActive fields
        const updateData = await faqsModel.findByIdAndUpdate(
            id, 
            { 
                status: status,
                isActive: isActive
            }, 
            { new: true }
        );
        
        console.log('📊 Database update result:', updateData ? 'SUCCESS' : 'NOT FOUND');
        console.log('📊 Updated item status:', updateData?.status);
        console.log('📊 Updated item isActive:', updateData?.isActive);
        
        if (!updateData) {
            return res.status(404).json({
                success: false,
                message: 'Faqs item not found'
            });
        }
        
        res.status(200).json({
            success: true,
            data: updateData,
            message: 'Faqs item status updated successfully'
        });
        
    } catch (error) {
        console.error('Error updating faqs status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update faqs status',
            error: error.message
        });
    }
};