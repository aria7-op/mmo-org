import express from "express";
import { getPolicies, getPolicy, createPolicy, updatePolicy, deletePolicy } from '../controllers/policyController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { uploadSingle } from '../middleware/imageUpload.js';

const router = express.Router();

router.get('/', getPolicies);
router.get('/:id', getPolicy);
router.post('/', requireAuth, ...uploadSingle('file', 'policies'), createPolicy);
router.put('/:id', requireAuth, ...uploadSingle('file', 'policies'), updatePolicy);
router.delete('/:id', requireAuth, deletePolicy);

export default router;

