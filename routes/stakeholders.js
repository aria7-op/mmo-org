import express from 'express';
import {
    getStakeholders,
    getStakeholder,
    createStakeholder,
    updateStakeholder,
    deleteStakeholder,
    uploadStakeholderLogo,
    handleStakeholderUploadError
} from '../controllers/stakeholderController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getStakeholders);
router.get('/:id', getStakeholder);

// Protected routes (require authentication)
router.post('/', requireAuth, uploadStakeholderLogo, handleStakeholderUploadError, createStakeholder);
router.put('/:id', requireAuth, uploadStakeholderLogo, handleStakeholderUploadError, updateStakeholder);
router.delete('/:id', requireAuth, deleteStakeholder);

export default router;
