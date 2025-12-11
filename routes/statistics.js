import express from 'express';
import { getPublicStatistics } from '../controllers/statisticsController.js';

const router = express.Router();

// Public endpoint - no authentication required
router.get('/', getPublicStatistics);
router.get('/counter', getPublicStatistics); // Alias for counter component

export default router;


