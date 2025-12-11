import express from "express";
import { getAnnualReports, getAnnualReport, createAnnualReport, updateAnnualReport, deleteAnnualReport } from '../controllers/annualReportController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { uploadSingle } from '../middleware/imageUpload.js';

const router = express.Router();

router.get('/', getAnnualReports);
router.get('/:id', getAnnualReport);
router.post('/', requireAuth, ...uploadSingle('file', 'annual_reports'), createAnnualReport);
router.put('/:id', requireAuth, ...uploadSingle('file', 'annual_reports'), updateAnnualReport);
router.delete('/:id', requireAuth, deleteAnnualReport);

export default router;

