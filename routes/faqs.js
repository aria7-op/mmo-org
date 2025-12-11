import express from "express";
import {getAllFaqs, 
  postFaqs, 
  findFaqsOrSearch, 
  updateFaqs, 
  deletefaqs, 
  uploadFaqsImage, 
  handleFaqsUploadError,
  getPopularSearches,
  getSearchAnalytics,
  getFrequentlyAskedQuestions,
  rateFaqHelpfulness, updateFaqsStatus} from '../controllers/faqsController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { searchLimiter, uploadLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Basic CRUD operations
router.get('/faqs', getAllFaqs);
router.post('/faqs', requireAuth, uploadLimiter, uploadFaqsImage, handleFaqsUploadError, postFaqs);
router.get('/faqs/:param', searchLimiter, findFaqsOrSearch);
router.put('/faqs/:id', requireAuth, uploadFaqsImage, handleFaqsUploadError, updateFaqs);
router.delete('/faqs/:id', requireAuth, deletefaqs);

// Analytics and search endpoints
router.get('/faqs/analytics/popular-searches', requireAuth, getPopularSearches);
router.get('/faqs/analytics/search-analytics', requireAuth, getSearchAnalytics);
router.get('/faqs/analytics/frequent-questions', requireAuth, getFrequentlyAskedQuestions);
router.post('/faqs/:id/rate', rateFaqHelpfulness);
router.patch('/faqs/:id/status', requireAuth, updateFaqsStatus);

export default router;