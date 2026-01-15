import express from 'express';
import { 
    getStrategicPartnerships, 
    postStrategicPartnerships, 
    findStrategicPartnershipsOrSearch, 
    updateStrategicPartnerships, 
    deleteStrategicPartnerships, 
    uploadStrategicPartnershipsImages, 
    handleStrategicPartnershipsUploadError 
} from '../controllers/strategicPartnershipsController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/strategic-partnerships', getStrategicPartnerships);
router.get('/strategic-partnerships/:param', findStrategicPartnershipsOrSearch);

// Protected routes (admin only)
router.post('/strategic-partnerships', requireAuth, uploadStrategicPartnershipsImages, handleStrategicPartnershipsUploadError, postStrategicPartnerships);
router.put('/strategic-partnerships/:id', requireAuth, uploadStrategicPartnershipsImages, handleStrategicPartnershipsUploadError, updateStrategicPartnerships);
router.patch('/strategic-partnerships/:id', requireAuth, uploadStrategicPartnershipsImages, handleStrategicPartnershipsUploadError, updateStrategicPartnerships);
router.delete('/strategic-partnerships/:id', requireAuth, deleteStrategicPartnerships);

export default router;
