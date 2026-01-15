import express from 'express';
import { 
    getGoalsObjectives, 
    postGoalsObjectives, 
    findGoalsObjectivesOrSearch, 
    updateGoalsObjectives, 
    deleteGoalsObjectives, 
    uploadGoalsObjectivesImages, 
    handleGoalsObjectivesUploadError 
} from '../controllers/goalsObjectivesController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/goals-objectives', getGoalsObjectives);
router.get('/goals-objectives/:param', findGoalsObjectivesOrSearch);

// Protected routes (admin only)
router.post('/goals-objectives', requireAuth, uploadGoalsObjectivesImages, handleGoalsObjectivesUploadError, postGoalsObjectives);
router.put('/goals-objectives/:id', requireAuth, uploadGoalsObjectivesImages, handleGoalsObjectivesUploadError, updateGoalsObjectives);
router.patch('/goals-objectives/:id', requireAuth, uploadGoalsObjectivesImages, handleGoalsObjectivesUploadError, updateGoalsObjectives);
router.delete('/goals-objectives/:id', requireAuth, deleteGoalsObjectives);

export default router;
