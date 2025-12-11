import express from "express";
import {getAllGallery, postGallery, findGalleryOrSearch, updateGallery, updateGalleryStatus, deletegallery, uploadGalleryImage, handleGalleryUploadError, incrementGalleryView, incrementGalleryLike, incrementGalleryShare} from '../controllers/galleryController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireAdminForWrite, validateContentCreation } from '../middleware/attackProtection.js';

const router = express.Router();

router.get('/gallery', getAllGallery);
router.post('/gallery', requireAuth, requireAdminForWrite, validateContentCreation, uploadGalleryImage, handleGalleryUploadError, postGallery);
router.get('/gallery/:param', findGalleryOrSearch);
router.put('/gallery/:id', requireAuth, requireAdminForWrite, validateContentCreation, uploadGalleryImage, handleGalleryUploadError, updateGallery);
router.patch('/gallery/:id/status', requireAuth, requireAdminForWrite, updateGalleryStatus);
router.delete('/gallery/:id', requireAuth, requireAdminForWrite, deletegallery);
router.post('/gallery/:id/view', incrementGalleryView);
router.post('/gallery/:id/like', incrementGalleryLike);
router.post('/gallery/:id/share', incrementGalleryShare);

export default router;