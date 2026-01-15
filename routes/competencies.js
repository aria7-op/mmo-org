import express from 'express';
import {
    getCompetencies,
    getCompetency,
    createCompetency,
    updateCompetency,
    deleteCompetency,
    uploadCompetencyImage,
    handleCompetencyUploadError
} from '../controllers/competencyController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getCompetencies);
router.get('/:id', getCompetency);
router.post('/', requireAuth, ...uploadCompetencyImage, handleCompetencyUploadError, createCompetency);
router.put('/:id', requireAuth, ...uploadCompetencyImage, handleCompetencyUploadError, updateCompetency);
router.delete('/:id', requireAuth, deleteCompetency);

export default router;
