import express from "express";
import { getVolunteers, getVolunteer, createVolunteer, updateVolunteer, deleteVolunteer, uploadVolunteerImage, handleVolunteerUploadError } from '../controllers/volunteerController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getVolunteers);
router.get('/:id', getVolunteer);
router.post('/', uploadVolunteerImage, handleVolunteerUploadError, createVolunteer); // Public endpoint for applications
router.put('/:id', requireAuth, uploadVolunteerImage, handleVolunteerUploadError, updateVolunteer);
router.delete('/:id', requireAuth, deleteVolunteer);

export default router;

