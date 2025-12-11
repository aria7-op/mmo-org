import express from "express";
import { getRFQs, getRFQ, createRFQ, updateRFQ, deleteRFQ } from '../controllers/rfqController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { uploadSingle } from '../middleware/imageUpload.js';

const router = express.Router();

router.get('/', getRFQs);
router.get('/:id', getRFQ);
router.post('/', requireAuth, ...uploadSingle('file', 'rfqs'), createRFQ);
router.put('/:id', requireAuth, ...uploadSingle('file', 'rfqs'), updateRFQ);
router.delete('/:id', requireAuth, deleteRFQ);

export default router;

