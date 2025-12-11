import express from "express";
import { getProvinces, getProvince, createProvince, updateProvince, deleteProvince } from '../controllers/provinceController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import multer from 'multer';

// Multer configuration for handling multipart/form-data (even without files)
const upload = multer();

const router = express.Router();

router.get('/', getProvinces);
router.get('/:id', getProvince);
router.post('/', requireAuth, upload.none(), createProvince);
router.put('/:id', requireAuth, upload.none(), updateProvince);
router.delete('/:id', requireAuth, deleteProvince);

export default router;

