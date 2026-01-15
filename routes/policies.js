import express from "express";
import { getPolicies, getPolicy, createPolicy, updatePolicy, deletePolicy } from '../controllers/policyController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { uploadDocument, handleUploadError } from '../middleware/imageUpload.js';

const router = express.Router();

// Debug middleware to log route matching
router.use((req, res, next) => {
  console.log(`🔍 Policies route matched - Path: ${req.path}, Method: ${req.method}, Original URL: ${req.originalUrl}`);
  next();
});

router.get('/', getPolicies);
router.get('/:id', getPolicy);

// Create policy with document upload
const uploadMiddleware = uploadDocument('file', 'policies');
console.log('📋 Policies route - uploadDocument middleware:', uploadMiddleware);
router.post('/', requireAuth, ...uploadMiddleware, handleUploadError, createPolicy);

// Update policy with document upload
router.put('/:id', requireAuth, ...uploadDocument('file', 'policies'), updatePolicy);
router.delete('/:id', requireAuth, deletePolicy);

export default router;

