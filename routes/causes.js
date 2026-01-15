import express from "express";
import { getAllCauses, getCause, createCause, updateCause, deleteCause } from '../controllers/causesController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getAllCauses);
router.get('/:id', getCause);
router.post('/', requireAuth, createCause);
router.put('/:id', requireAuth, updateCause);
router.delete('/:id', requireAuth, deleteCause);

export default router;
