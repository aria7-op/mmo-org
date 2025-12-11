import express from 'express';
import { body } from 'express-validator';
import {
  getAllContacts,
  getContactById,
  createContact,
  updateContactStatus,
  addContactResponse,
  deleteContact,
  getContactStats
} from '../controllers/contactController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { contactLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Validation middleware for contact form
const contactValidation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters')
    .matches(/^[a-zA-Z\s\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+$/)
    .withMessage('Name can only contain letters and spaces'),
  
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  
  body('subject')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Subject cannot exceed 200 characters'),
  
  body('message')
    .trim()
    .isLength({ min: 10, max: 5000 })
    .withMessage('Message must be between 10 and 5000 characters'),
  
  body('phone')
    .optional()
    .trim()
    .custom((value) => {
      if (value && value.length > 0) {
        return /^[\+]?[1-9][\d]{0,15}$/.test(value);
      }
      return true;
    })
    .withMessage('Please provide a valid phone number'),
  
  body('department')
    .optional()
    .isIn(['general', 'research', 'education', 'exhibitions', 'events', 'donations', 'media', 'technical'])
    .withMessage('Invalid department selected')
];

// Public routes with rate limiting
router.post('/', contactLimiter, contactValidation, createContact);

// Admin routes (require authentication)
router.get('/', authenticateToken, getAllContacts);
router.get('/stats', authenticateToken, getContactStats);
router.get('/:id', authenticateToken, getContactById);
router.put('/:id/status', authenticateToken, updateContactStatus);
router.put('/:id/response', authenticateToken, addContactResponse);
router.delete('/:id', authenticateToken, deleteContact);

export default router;