import express from "express";
import { getFocusAreas, getFocusArea, createFocusArea, updateFocusArea, deleteFocusArea } from '../controllers/focusAreaController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { uploadSingle } from '../middleware/imageUpload.js';

const router = express.Router();

router.get('/', getFocusAreas);
router.get('/:id', getFocusArea);
router.post('/', requireAuth, ...uploadSingle('image', 'focus_areas'), createFocusArea);
router.put('/:id', requireAuth, ...uploadSingle('image', 'focus_areas'), updateFocusArea);
router.delete('/:id', requireAuth, deleteFocusArea);

export default router;

