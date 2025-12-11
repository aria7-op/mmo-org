import express from 'express';
import {
  trackVisitor,
  getVisitorStats,
  getAllVisitors,
  getVisitorByIp,
  deleteVisitor,
  getVisitorAnalytics
} from '../controllers/visitorTrackingController.js';

const router = express.Router();

// Track a visitor visit
router.post('/track', trackVisitor);

// Get visitor statistics
router.get('/stats', getVisitorStats);

// Get visitor analytics for dashboard
router.get('/analytics', getVisitorAnalytics);

// Get all visitors with pagination
router.get('/', getAllVisitors);

// Get visitor by IP
router.get('/ip/:ip', getVisitorByIp);

// Delete visitor (soft delete)
router.delete('/:id', deleteVisitor);

export default router;