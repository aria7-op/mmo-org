import express from "express";
import {getAllOpportunities, postOpportunity, findOpportunityOrSearch, updateOpportunity, deleteOpportunity, uploadOpportunityImage, handleOpportunityUploadError, updateOpportunitiesStatus} from '../controllers/opportunityController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { searchLimiter, uploadLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.get('/', getAllOpportunities);
router.post('/', requireAuth, uploadLimiter, uploadOpportunityImage, handleOpportunityUploadError, postOpportunity);
router.get('/:param', searchLimiter, findOpportunityOrSearch);
router.put('/:id', requireAuth, uploadOpportunityImage, handleOpportunityUploadError, updateOpportunity);
router.delete('/:id', requireAuth, deleteOpportunity);
router.patch('/:id/status', requireAuth, updateOpportunitiesStatus);

export default router;