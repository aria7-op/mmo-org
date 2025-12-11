import express from "express";
import { getComplaints, getComplaint, createComplaint, updateComplaint, deleteComplaint } from '../controllers/complaintController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', requireAuth, getComplaints);
router.get('/:id', requireAuth, getComplaint);
router.post('/', createComplaint); // Public endpoint for submissions
router.put('/:id', requireAuth, updateComplaint);
router.delete('/:id', requireAuth, deleteComplaint);

export default router;

