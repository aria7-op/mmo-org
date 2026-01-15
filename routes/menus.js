import express from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { getMenus, getMenuTree, createMenu, updateMenu, patchMenu, deleteMenu } from '../controllers/menuController.js';

const router = express.Router();

// Public reads
router.get('/', getMenus);
router.get('/tree', getMenuTree);

// Admin writes
router.post('/', requireAuth, createMenu);
router.put('/:id', requireAuth, updateMenu);
router.patch('/:id', requireAuth, patchMenu);
router.delete('/:id', requireAuth, deleteMenu);

export default router;
