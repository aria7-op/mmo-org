import express from 'express';
import { trackActivity, getSessionStatus } from '../controllers/sessionController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Track user activity (requires authentication)
router.post('/activity', requireAuth, trackActivity);

// Get session status (requires authentication)
router.get('/status', requireAuth, getSessionStatus);

export default router;



