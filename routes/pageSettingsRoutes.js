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
import { uploadSingle, uploadMultiple, uploadFields, optionalUploadFields, handleUploadError, setCollectionName } from '../middleware/imageUpload.js';

const router = express.Router();

// Guard against malformed multipart/form-data without boundary to avoid Busboy errors
const rejectMalformedMultipart = (req, res, next) => {
  try {
    const ct = (req.headers['content-type'] || '').toLowerCase();
    if (ct.includes('multipart/form-data') && !ct.includes('boundary=')) {
      return res.status(400).json({
        success: false,
        message: 'Malformed multipart/form-data: boundary parameter is missing. If uploading files, use FormData and do not set Content-Type manually.'
      });
    }
    next();
  } catch (e) {
    next(e);
  }
};

// Get all page settings
router.get('/', getAllPageSettings);

// Get page settings by page name
router.get('/:pageName', getPageSettingsByName);

// Create or update page settings - accepts both 'images' (hero images) and 'bodyImage' fieldnames
router.post(
  '/',
  requireAuth,
  rejectMalformedMultipart,
  setCollectionName('page_settings'),
  ...optionalUploadFields([
    { name: 'images', maxCount: 10 },
    { name: 'bodyImage', maxCount: 1 },
    // Temporary: accept alternative/legacy field names without rejecting the request
    { name: 'pagesettings', maxCount: 10 },
    { name: 'image', maxCount: 10 },
    { name: 'heroImage', maxCount: 10 }
  ], 'page_settings', true),
  handleUploadError,
  createOrUpdatePageSettings
);

// Update hero image for a specific page (handles both hero images and body image)
router.put(
  '/:pageName/hero-image',
  requireAuth,
  setCollectionName('page_settings'),
  ...optionalUploadFields([
    { name: 'images', maxCount: 10 },
    { name: 'image', maxCount: 10 },
    { name: 'heroImage', maxCount: 10 }
  ], 'page_settings', true),
  handleUploadError,
  updatePageHeroImage
);

// Update body image for a specific page (separate endpoint for body image)
router.put(
  '/:pageName/body-image',
  requireAuth,
  setCollectionName('page_settings'),
  ...optionalUploadFields([
    { name: 'bodyImage', maxCount: 1 },
    { name: 'image', maxCount: 1 }
  ], 'page_settings', true),
  handleUploadError,
  updatePageBodyImage
);

// General update of page settings by pageName (JSON or multipart)
router.put(
  '/:pageName',
  requireAuth,
  rejectMalformedMultipart,
  setCollectionName('page_settings'),
  ...optionalUploadFields([
    { name: 'images', maxCount: 10 },
    { name: 'bodyImage', maxCount: 1 },
    { name: 'image', maxCount: 10 },
    { name: 'heroImage', maxCount: 10 }
  ], 'page_settings', true),
  handleUploadError,
  createOrUpdatePageSettings
);

router.patch(
  '/:pageName',
  requireAuth,
  rejectMalformedMultipart,
  setCollectionName('page_settings'),
  ...optionalUploadFields([
    { name: 'images', maxCount: 10 },
    { name: 'bodyImage', maxCount: 1 },
    { name: 'image', maxCount: 10 },
    { name: 'heroImage', maxCount: 10 }
  ], 'page_settings', true),
  handleUploadError,
  createOrUpdatePageSettings
);

// Delete page settings
router.delete('/:pageName', requireAuth, deletePageSettings);

export default router;