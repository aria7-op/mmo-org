import express from "express";
import {getAllNews, postNews, findNewsOrSearch, updateNews, deletenews, uploadNewsImage, handleNewsUploadError, incrementNewsView, incrementNewsLike, incrementNewsShare, updateNewsStatus} from '../controllers/newsController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireAdminForWrite, validateContentCreation } from '../middleware/attackProtection.js';

const router = express.Router();

router.get('/', getAllNews);
// SECURITY: Require admin role AND validate content for write operations
// validateContentCreation is commented out in development
router.post('/', requireAuth, requireAdminForWrite, uploadNewsImage, handleNewsUploadError, postNews);
router.get('/:param', findNewsOrSearch);
router.put('/:id', requireAuth, requireAdminForWrite, uploadNewsImage, handleNewsUploadError, updateNews);
router.patch('/:id/status', requireAuth, requireAdminForWrite, updateNewsStatus);
router.delete('/:id', requireAuth, requireAdminForWrite, deletenews);
router.post('/:id/view', incrementNewsView);
router.post('/:id/like', incrementNewsLike);
router.post('/:id/share', incrementNewsShare);

export default router;