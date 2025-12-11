import express from "express";
import { getCaseStudies, getCaseStudy, createCaseStudy, updateCaseStudy, deleteCaseStudy } from '../controllers/caseStudyController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { uploadSingle } from '../middleware/imageUpload.js';

const router = express.Router();

router.get('/', getCaseStudies);
router.get('/:id', getCaseStudy);
router.post('/', requireAuth, ...uploadSingle('image', 'case_studies'), createCaseStudy);
router.put('/:id', requireAuth, ...uploadSingle('image', 'case_studies'), updateCaseStudy);
router.delete('/:id', requireAuth, deleteCaseStudy);

export default router;

