import express from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import {
  getPartners,
  getPartner,
  createPartner,
  updatePartner,
  deletePartner,
  uploadPartnerLogo,
  handlePartnerUploadError
} from '../controllers/partnerController.js';

const router = express.Router();

router.get('/', getPartners);
router.get('/:id', getPartner);
router.post('/', requireAuth, ...uploadPartnerLogo, handlePartnerUploadError, createPartner);
router.put('/:id', requireAuth, ...uploadPartnerLogo, handlePartnerUploadError, updatePartner);
router.delete('/:id', requireAuth, deletePartner);

export default router;
