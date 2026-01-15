import express from 'express';
import { createRequire } from 'module';
import { authenticateToken } from '../middleware/authMiddleware.js';

const require = createRequire(import.meta.url);
const router = express.Router();
const programController = require('../controllers/programController.js');
const { body, validationResult } = require('express-validator');

// Validation middleware
const validateProgram = [
    body('title.en').notEmpty().withMessage('English title is required'),
    body('title.dr').notEmpty().withMessage('Dari title is required'),
    body('title.ps').notEmpty().withMessage('Pashto title is required'),
    body('description.en').notEmpty().withMessage('English description is required'),
    body('description.dr').notEmpty().withMessage('Dari description is required'),
    body('description.ps').notEmpty().withMessage('Pashto description is required'),
    body('overview.en').notEmpty().withMessage('English overview is required'),
    body('overview.dr').notEmpty().withMessage('Dari overview is required'),
    body('overview.ps').notEmpty().withMessage('Pashto overview is required'),
    body('slug').notEmpty().withMessage('Slug is required')
        .isSlug().withMessage('Invalid slug format')
        .isLength({ min: 3, max: 50 }).withMessage('Slug must be 3-50 characters'),
    body('readMoreLink.en').isURL().withMessage('Valid read more link is required'),
    body('isActive').optional().isBoolean().withMessage('Active status must be boolean'),
    body('order').optional().isInt({ min: 0 }).withMessage('Order must be a positive integer')
];

// Routes
// GET /api/programs - Get all programs
router.get('/', programController.getAllPrograms);

// GET /api/programs/:slug - Get program by slug
router.get('/:slug', programController.getProgramBySlug);

// POST /api/programs - Create new program
router.post('/', 
    authenticateToken,
    programController.uploadProgramFiles,
    validateProgram,
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return next();
        }
        
        // Return validation errors
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: errors.array()
        });
    },
    programController.createProgram
);

// PUT /api/programs/:slug - Update program
router.put('/:slug', 
    authenticateToken,
    programController.uploadProgramFiles,
    validateProgram,
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return next();
        }
        
        // Return validation errors
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: errors.array()
        });
    },
    programController.updateProgram
);

// DELETE /api/programs/:slug - Delete program
router.delete('/:slug', 
    authenticateToken,
    programController.deleteProgram
);

// PUT /api/programs/reorder - Reorder programs
router.put('/reorder', 
    authenticateToken,
    programController.reorderPrograms
);

// Error handling middleware
router.use((error, req, res, next) => {
    if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
            success: false,
            message: 'File size too large. Maximum size is 5MB'
        });
    }
    
    if (error.code === 'LIMIT_FILE_COUNT') {
        return res.status(400).json({
            success: false,
            message: 'Too many files uploaded'
        });
    }
    
    if (error.message === 'Only image files are allowed') {
        return res.status(400).json({
            success: false,
            message: 'Only image files are allowed'
        });
    }
    
    next(error);
});

export default router;