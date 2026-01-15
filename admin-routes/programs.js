import express from 'express';
import { createRequire } from 'module';
import { authenticateToken } from '../middleware/authMiddleware.js';

const require = createRequire(import.meta.url);
const programController = require('../controllers/programController.js');
const router = express.Router();

// Admin program management routes
router.get('/programs', authenticateToken, (req, res) => {
    res.render('admin/programs/index', {
        title: 'Program Management',
        user: req.user,
        layout: 'admin'
    });
});

router.get('/programs/new', authenticateToken, (req, res) => {
    res.render('admin/programs/create', {
        title: 'Create Program',
        user: req.user,
        layout: 'admin'
    });
});

router.get('/programs/edit/:slug', authenticateToken, async (req, res) => {
    try {
        const Program = require('../models/Program');
        const program = await Program.findOne({ slug: req.params.slug });
        
        if (!program) {
            return res.status(404).render('admin/404', {
                title: 'Program Not Found',
                user: req.user,
                layout: 'admin'
            });
        }

        res.render('admin/programs/edit', {
            title: 'Edit Program',
            user: req.user,
            program,
            layout: 'admin'
        });
    } catch (error) {
        console.error('Error loading program for edit:', error);
        res.status(500).render('admin/500', {
            title: 'Server Error',
            user: req.user,
            layout: 'admin'
        });
    }
});

export default router;
