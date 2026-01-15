import express from "express";
import { getOrganizationProfile, createOrganizationProfile, updateOrganizationProfile, deleteOrganizationProfile, upsertOrganizationProfile, getMissionVisionSummary, getStrategicUnits, getStructure, patchMissionVisionSummary, patchStrategicUnits, patchStructure, getBoardMembers, getExecutiveTeam } from '../controllers/organizationProfileController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getOrganizationProfile);
// Read-only slices for FE
router.get('/mission-vision', getMissionVisionSummary);
router.get('/strategic-units', getStrategicUnits);
router.get('/structure', getStructure);
// Dedicated endpoints
router.get('/board', getBoardMembers);
router.get('/executive', getExecutiveTeam);

// Admin create/update
router.post('/', requireAuth, createOrganizationProfile);
router.put('/:id', requireAuth, updateOrganizationProfile);

// Admin granular PATCH for specific slices (place BEFORE param routes to avoid conflicts)
// TEMP: remove auth to diagnose 500 with no logs; restore requireAuth after fix
router.patch('/mission-vision', patchMissionVisionSummary);
router.patch('/strategic-units', requireAuth, patchStrategicUnits);
router.patch('/structure', requireAuth, patchStructure);

// Singleton upsert and ID-based update
router.patch('/', requireAuth, upsertOrganizationProfile); // Singleton PATCH (no ID)
router.patch('/:id', requireAuth, updateOrganizationProfile);

router.delete('/:id', requireAuth, deleteOrganizationProfile);

export default router;

