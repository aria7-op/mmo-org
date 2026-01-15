import express from "express";
import { getRFQs, getRFQ, createRFQ, updateRFQ, deleteRFQ } from '../controllers/rfqController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { uploadDocument, handleUploadError } from '../middleware/imageUpload.js';

const router = express.Router();

router.get('/', getRFQs);
router.get('/:id', getRFQ);
router.post('/', requireAuth, ...uploadDocument('file', 'rfqs'), handleUploadError, createRFQ);
router.put('/:id', requireAuth, ...uploadDocument('file', 'rfqs'), handleUploadError, updateRFQ);
router.delete('/:id', requireAuth, deleteRFQ);

export default router;

