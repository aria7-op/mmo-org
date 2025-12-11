import express from 'express';
import { adminLogin, getAdminStats, getRecentActivity, verifyAdminToken, verifyRecaptcha } from '../controllers/adminController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Admin authentication routes with strict rate limiting
router.post('/admin/auth/login', authLimiter, adminLogin);
router.post('/admin/auth/verify-recaptcha', authLimiter, verifyRecaptcha);
router.get('/admin/auth/verify', verifyAdminToken);

// Admin dashboard routes (require authentication)
router.get('/admin/dashboard/stats', requireAuth, getAdminStats);
router.get('/admin/dashboard/activity', requireAuth, getRecentActivity);

export default router;