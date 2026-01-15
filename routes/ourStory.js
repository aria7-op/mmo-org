import express from 'express';
import { 
    getOurStory, 
    postOurStory, 
    findOurStoryOrSearch, 
    updateOurStory, 
    deleteOurStory, 
    uploadOurStoryImages, 
    handleOurStoryUploadError 
} from '../controllers/ourStoryController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/our-story', getOurStory);
router.get('/our-story/:param', findOurStoryOrSearch);

// Protected routes (admin only)
router.post('/our-story', requireAuth, uploadOurStoryImages, handleOurStoryUploadError, postOurStory);
router.put('/our-story/:id', requireAuth, uploadOurStoryImages, handleOurStoryUploadError, updateOurStory);
router.patch('/our-story/:id', requireAuth, uploadOurStoryImages, handleOurStoryUploadError, updateOurStory);
router.delete('/our-story/:id', requireAuth, deleteOurStory);

export default router;
