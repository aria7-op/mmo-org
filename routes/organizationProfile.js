import express from "express";
import { getOrganizationProfile, createOrganizationProfile, updateOrganizationProfile, deleteOrganizationProfile } from '../controllers/organizationProfileController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getOrganizationProfile);
router.post('/', requireAuth, createOrganizationProfile);
router.put('/:id', requireAuth, updateOrganizationProfile);
router.delete('/:id', requireAuth, deleteOrganizationProfile);

export default router;

