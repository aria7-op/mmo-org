import express from "express";
import { getAllProducts, getProduct, createProduct, updateProduct, deleteProduct, getCart, addToCart, checkout } from '../controllers/shopController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Product routes
router.get('/products', getAllProducts);
router.get('/products/:id', getProduct);
router.post('/products', requireAuth, createProduct);
router.put('/products/:id', requireAuth, updateProduct);
router.delete('/products/:id', requireAuth, deleteProduct);

// Cart routes
router.get('/cart', requireAuth, getCart);
router.post('/cart', requireAuth, addToCart);
router.post('/checkout', requireAuth, checkout);

export default router;
