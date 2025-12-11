import express from "express";
import { getPrograms, getProgram, createProgram, updateProgram, deleteProgram } from '../controllers/programController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { uploadSingle } from '../middleware/imageUpload.js';

const router = express.Router();

router.get('/', getPrograms);
router.get('/:id', getProgram);
router.post('/', requireAuth, ...uploadSingle('image', 'programs'), createProgram);
router.put('/:id', requireAuth, ...uploadSingle('image', 'programs'), updateProgram);
router.delete('/:id', requireAuth, deleteProgram);

export default router;

