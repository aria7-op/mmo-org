import express from 'express';
import {
    getAllPageSettings,
    getPageSettingsByName,
    createOrUpdatePageSettings,
    updatePageHeroImage,
    updatePageBodyImage,
    deletePageSettings
} from '../controllers/pageSettingsController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { uploadSingle, uploadMultiple, handleUploadError, setCollectionName } from '../middleware/imageUpload.js';

const router = express.Router();

// Get all page settings
router.get('/', getAllPageSettings);

// Get page settings by page name
router.get('/:pageName', getPageSettingsByName);

// Create or update page settings
router.post('/', requireAuth, setCollectionName('page_settings'), uploadMultiple('images', 'page_settings', 10), handleUploadError, createOrUpdatePageSettings);

// Update hero image for a specific page (handles both hero images and body image)
router.put('/:pageName/hero-image', requireAuth, setCollectionName('page_settings'), uploadMultiple('images', 'page_settings', 10), handleUploadError, updatePageHeroImage);

// Update body image for a specific page (separate endpoint for body image)
router.put('/:pageName/body-image', requireAuth, setCollectionName('page_settings'), uploadSingle('bodyImage', 'page_settings', 1), handleUploadError, updatePageBodyImage);

// Delete page settings
router.delete('/:pageName', requireAuth, deletePageSettings);

export default router;