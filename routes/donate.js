import express from "express";
import {getAllDonate, postDonate, findDonateOrSearch, updateDonate, deletedonate, uploadDonationsImage, handleDonationsUploadError} from '../controllers/donateController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/donate', getAllDonate);
// Make donation POST public - anyone should be able to donate
router.post('/donate', uploadDonationsImage, handleDonationsUploadError, postDonate);
router.get('/donate/:param', findDonateOrSearch);
// Admin operations still require auth
router.put('/donate/:id', requireAuth, uploadDonationsImage, handleDonationsUploadError, updateDonate);
router.delete('/donate/:id', requireAuth, deletedonate);

export default router;