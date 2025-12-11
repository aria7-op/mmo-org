import express from 'express';
import { getDashboardStats, getDashboardCharts } from '../controllers/dashboardController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Get dashboard statistics (require authentication)
router.get('/dashboard/stats', requireAuth, getDashboardStats);

// Get dashboard charts data (require authentication)
router.get('/dashboard/charts', requireAuth, getDashboardCharts);

export default router;