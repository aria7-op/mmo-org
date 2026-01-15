import express from "express";
import { getAnnualReports, getAnnualReport, createAnnualReport, updateAnnualReport, deleteAnnualReport } from '../controllers/annualReportController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { uploadSingle, uploadDocument, handleUploadError } from '../middleware/imageUpload.js';

const router = express.Router();

router.get('/', getAnnualReports);
router.get('/:id', getAnnualReport);
// Accept PDF document uploads with uploadDocument, and images with uploadSingle depending on field name.
router.post('/', requireAuth, (req, res, next) => next(), ...uploadDocument('file', 'annual_reports'), handleUploadError, createAnnualReport);
router.put('/:id', requireAuth, ...uploadDocument('file', 'annual_reports'), handleUploadError, updateAnnualReport);
router.delete('/:id', requireAuth, deleteAnnualReport);

export default router;

