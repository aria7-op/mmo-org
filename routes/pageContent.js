import express from 'express';
import {
    getAllPageContent,
    getPageContentBySlug,
    getPageContentById,
    createPageContent,
    updatePageContent,
    deletePageContent,
    searchPageContent,
    uploadPageImages,
    handlePageUploadError
} from '../controllers/pageContentController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getAllPageContent);
router.get('/search', searchPageContent);
router.get('/slug/:slug', getPageContentBySlug);
router.get('/:id', getPageContentById);

// Protected routes (admin only)
router.post('/', requireAuth, uploadPageImages, handlePageUploadError, createPageContent);
router.put('/:id', requireAuth, uploadPageImages, handlePageUploadError, updatePageContent);
router.patch('/:id', requireAuth, uploadPageImages, handlePageUploadError, updatePageContent);
router.delete('/:id', requireAuth, deletePageContent);

export default router;
