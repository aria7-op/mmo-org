import express from 'express';
import { 
    getCoverageArea, 
    postCoverageArea, 
    findCoverageAreaOrSearch, 
    updateCoverageArea, 
    deleteCoverageArea, 
    uploadCoverageAreaImages, 
    handleCoverageAreaUploadError 
} from '../controllers/coverageAreaController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/coverage-area', getCoverageArea);
router.get('/coverage-area/:param', findCoverageAreaOrSearch);

// Protected routes (admin only)
router.post('/coverage-area', requireAuth, uploadCoverageAreaImages, handleCoverageAreaUploadError, postCoverageArea);
router.put('/coverage-area/:id', requireAuth, uploadCoverageAreaImages, handleCoverageAreaUploadError, updateCoverageArea);
router.patch('/coverage-area/:id', requireAuth, uploadCoverageAreaImages, handleCoverageAreaUploadError, updateCoverageArea);
router.delete('/coverage-area/:id', requireAuth, deleteCoverageArea);

export default router;
