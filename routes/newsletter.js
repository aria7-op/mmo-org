import express from 'express';
import { body, param, query } from 'express-validator';
import {
  subscribe,
  unsubscribe,
  getAllSubscribers,
  getSubscriber,
  updatePreferences,
  getStats
} from '../controllers/newsletterController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Validation rules
const emailValidation = body('email')
  .isEmail()
  .normalizeEmail()
  .withMessage('Please provide a valid email address');

const preferencesValidation = body('preferences')
  .optional()
  .isObject()
  .withMessage('Preferences must be an object');

const preferencesFieldsValidation = [
  body('preferences.events').optional().isBoolean().withMessage('Events preference must be boolean'),
  body('preferences.exhibitions').optional().isBoolean().withMessage('Exhibitions preference must be boolean'),
  body('preferences.news').optional().isBoolean().withMessage('News preference must be boolean'),
  body('preferences.research').optional().isBoolean().withMessage('Research preference must be boolean')
];

const emailParamValidation = param('email')
  .isEmail()
  .normalizeEmail()
  .withMessage('Please provide a valid email address');

const paginationValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('status').optional().isIn(['active', 'unsubscribed', 'all']).withMessage('Status must be active, unsubscribed, or all')
];

// Public routes
router.post('/subscribe', emailValidation, preferencesValidation, ...preferencesFieldsValidation, subscribe);
router.post('/unsubscribe', emailValidation, unsubscribe);

// Protected routes (admin only)
router.get('/subscribers', requireAuth, ...paginationValidation, getAllSubscribers);
router.get('/subscriber/:email', requireAuth, emailParamValidation, getSubscriber);
router.put('/subscriber/:email/preferences', requireAuth, emailParamValidation, preferencesValidation, ...preferencesFieldsValidation, updatePreferences);
router.get('/stats', requireAuth, getStats);

export default router;