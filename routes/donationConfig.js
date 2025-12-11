import express from "express";
import { getDonationConfig, updateDonationConfig } from '../controllers/donationConfigController.js';

const router = express.Router();

// Get donation configuration
router.get('/donation-config', getDonationConfig);

// Update donation configuration (admin only)
router.put('/donation-config', updateDonationConfig);

export default router;