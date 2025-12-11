import express from "express";
import {getAllFees, postFees, findFeesOrSearch, updateFees, deletefees, uploadFeesImage, handleFeesUploadError} from '../controllers/feesController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Legacy fees routes
router.get('/fee', getAllFees);
router.post('/fee', requireAuth, uploadFeesImage, handleFeesUploadError, postFees);
router.get('/fee/:param', findFeesOrSearch);
router.put('/fee/:id', requireAuth, uploadFeesImage, handleFeesUploadError, updateFees);
router.delete('/fee/:id', requireAuth, deletefees);

// NOTE: Visit fees routes have been moved to routes/visitFees.js
// to avoid conflicts and use the new controller

export default router;