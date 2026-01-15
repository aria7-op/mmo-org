import express from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { setCollectionName, optionalUploadFields, handleUploadError } from '../middleware/imageUpload.js';
import {
  getHomeSettings,
  upsertHomeSettings,
  upsertHomeHeroImages,
  upsertHomeBodyImage,
  deleteHomeSettings,
  addHomeHeroImages,
  updateHomeHeroImageByIndex,
  deleteHomeHeroImage,
  saveHomeHeroImagesStrict
} from '../controllers/homePageController.js';

const router = express.Router();

// Public get of current Home settings
router.get('/', getHomeSettings);

// Create/Update all page settings in one request (accepts multiple hero images with title and description)
router.post(
  '/',
  requireAuth,
  setCollectionName('home'),
  ...optionalUploadFields([
    { name: 'images', maxCount: 10 },
    { name: 'heroImage', maxCount: 10 },
    { name: 'image', maxCount: 10 },
    { name: 'bodyImage', maxCount: 1 }
  ], 'home', true),
  handleUploadError,
  upsertHomeSettings
);

// Update home settings by merging hero images/body image
router.put(
  '/',
  requireAuth,
  setCollectionName('home'),
  ...optionalUploadFields([
    { name: 'images', maxCount: 10 },
    { name: 'heroImage', maxCount: 10 },
    { name: 'image', maxCount: 10 },
    { name: 'bodyImage', maxCount: 1 }
  ], 'home', true),
  handleUploadError,
  upsertHomeSettings
);

// Dedicated hero images endpoint (batch add/replace via replaceHeroImages flag)
router.put(
  '/hero-images',
  requireAuth,
  setCollectionName('page_settings'),
  ...optionalUploadFields([
    { name: 'images', maxCount: 10 },
    { name: 'heroImages', maxCount: 10 },
    { name: 'heroImage', maxCount: 10 },
    { name: 'image', maxCount: 10 }
  ], 'page_settings', true),
  handleUploadError,
  upsertHomeHeroImages
);

// Strict save endpoint to guarantee per-image metadata mapping
router.post(
  '/hero-images/strict',
  requireAuth,
  setCollectionName('page_settings'),
  ...optionalUploadFields([
    { name: 'images', maxCount: 20 },
    { name: 'heroImages', maxCount: 20 },
    { name: 'heroImage', maxCount: 20 },
    { name: 'image', maxCount: 20 }
  ], 'page_settings', true),
  handleUploadError,
  saveHomeHeroImagesStrict
);

// Body image endpoint
router.put(
  '/body-image',
  requireAuth,
  setCollectionName('home'),
  ...optionalUploadFields([
    { name: 'bodyImage', maxCount: 1 },
    { name: 'image', maxCount: 1 }
  ], 'home', true),
  handleUploadError,
  upsertHomeBodyImage
);

// Fine-grained hero images CRUD
router.post(
  '/hero-images',
  requireAuth,
  setCollectionName('home'),
  ...optionalUploadFields([
    { name: 'images', maxCount: 10 },
    { name: 'heroImage', maxCount: 10 },
    { name: 'image', maxCount: 10 }
  ], 'home', true),
  handleUploadError,
  addHomeHeroImages
);

router.patch(
  '/hero-images/:index',
  requireAuth,
  setCollectionName('home'),
  ...optionalUploadFields([
    { name: 'image', maxCount: 1 },
    { name: 'images', maxCount: 1 },
    { name: 'heroImage', maxCount: 1 }
  ], 'home', true),
  handleUploadError,
  updateHomeHeroImageByIndex
);

router.delete('/hero-images/:index', requireAuth, deleteHomeHeroImage);
router.delete('/hero-images', requireAuth, deleteHomeHeroImage);

// Delete whole home settings
router.delete('/', requireAuth, deleteHomeSettings);

export default router;
