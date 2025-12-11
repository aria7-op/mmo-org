import express from "express";
import { getVolunteers, getVolunteer, createVolunteer, updateVolunteer, deleteVolunteer } from '../controllers/volunteerController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getVolunteers);
router.get('/:id', getVolunteer);
router.post('/', createVolunteer); // Public endpoint for applications
router.put('/:id', requireAuth, updateVolunteer);
router.delete('/:id', requireAuth, deleteVolunteer);

export default router;

