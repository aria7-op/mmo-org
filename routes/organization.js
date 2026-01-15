import express from "express";
import { getOrganizationProfile, createOrganizationProfile, upsertOrganizationProfile } from '../controllers/organizationProfileController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Frontend expects singleton endpoints at /organization
router.get('/', getOrganizationProfile);
router.post('/', requireAuth, createOrganizationProfile);
router.put('/', requireAuth, upsertOrganizationProfile);

export default router;
