import express from "express";
import {getTeamMembers,
    getTeamMemberById,
    findTeamMemberOrSearch,
    createTeamMember,
    updateTeamMember,
    deleteTeamMember,
    uploadTeamMemberImage,
    handleTeamMemberUploadError, updateTeamMembersStatus} from '../controllers/teamMemberController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validate, validationSchemas, paramValidations, fileValidations } from '../middleware/validationMiddleware.js';

const router = express.Router();

// Get all team members with optional filtering and sorting
router.get('/', getTeamMembers);

// Find team member by slug or search
router.get('/:param', findTeamMemberOrSearch);

// Create new team member
router.post('/', 
  requireAuth, 
  uploadTeamMemberImage, 
  handleTeamMemberUploadError, 
  createTeamMember
);

// Update team member
router.put('/:id', 
  requireAuth, 
  validate([paramValidations.objectId('id')]), 
  fileValidations.imageFile('imageFile'),
  uploadTeamMemberImage, 
  handleTeamMemberUploadError, 
  updateTeamMember
);

// Delete team member
router.delete('/:id', requireAuth, validate([paramValidations.objectId('id')]), deleteTeamMember);
router.patch('/:id/status', requireAuth, updateTeamMembersStatus);

export default router;