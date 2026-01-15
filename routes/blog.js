import express from "express";
import { getAllBlogs, getBlog, createBlog, updateBlog, deleteBlog } from '../controllers/blogController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getAllBlogs);
router.get('/:id', getBlog);
router.post('/', requireAuth, createBlog);
router.put('/:id', requireAuth, updateBlog);
router.delete('/:id', requireAuth, deleteBlog);

export default router;
