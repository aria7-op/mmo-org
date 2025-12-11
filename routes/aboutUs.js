import express from "express";
import {getAbout, postAbout, findAboutOrSearch, updateAbout, deleteAbout, uploadAboutImage, handleAboutUploadError} from '../controllers/aboutController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/about', getAbout);
router.post('/about', requireAuth, uploadAboutImage, handleAboutUploadError, postAbout);
router.get('/about/:param', findAboutOrSearch);
router.put('/about/:id', requireAuth, uploadAboutImage, handleAboutUploadError, updateAbout);
router.delete('/about/:id', requireAuth, deleteAbout);

export default router;