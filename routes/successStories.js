import express from "express";
import { getSuccessStories, getSuccessStory, createSuccessStory, updateSuccessStory, deleteSuccessStory } from '../controllers/successStoryController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { uploadSingle } from '../middleware/imageUpload.js';

const router = express.Router();

router.get('/', getSuccessStories);
router.get('/:id', getSuccessStory);
router.post('/', requireAuth, ...uploadSingle('image', 'success_stories'), createSuccessStory);
router.put('/:id', requireAuth, ...uploadSingle('image', 'success_stories'), updateSuccessStory);
router.delete('/:id', requireAuth, deleteSuccessStory);

export default router;

