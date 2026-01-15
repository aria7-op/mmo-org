import express from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  uploadProjectImages,
  handleProjectUploadError
} from '../controllers/projectController.js';

const router = express.Router();

router.get('/', getProjects);
router.get('/:id', getProject);
router.post('/', requireAuth, ...uploadProjectImages, handleProjectUploadError, createProject);
router.put('/:id', requireAuth, ...uploadProjectImages, handleProjectUploadError, updateProject);
router.delete('/:id', requireAuth, deleteProject);

export default router;
