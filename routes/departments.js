import express from 'express';
import { 
    getDepartments, 
    postDepartments, 
    findDepartmentsOrSearch, 
    updateDepartments, 
    deleteDepartments, 
    uploadDepartmentsImages, 
    handleDepartmentsUploadError 
} from '../controllers/departmentsController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/departments', getDepartments);
router.get('/departments/:param', findDepartmentsOrSearch);

// Protected routes (admin only)
router.post('/departments', requireAuth, uploadDepartmentsImages, handleDepartmentsUploadError, postDepartments);
router.put('/departments/:id', requireAuth, uploadDepartmentsImages, handleDepartmentsUploadError, updateDepartments);
router.patch('/departments/:id', requireAuth, uploadDepartmentsImages, handleDepartmentsUploadError, updateDepartments);
router.delete('/departments/:id', requireAuth, deleteDepartments);

export default router;
