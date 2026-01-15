import express from "express";
import {getAbout, postAbout, findAboutOrSearch, updateAbout, updateLatestAbout, deleteAbout, uploadAboutImage, handleAboutUploadError} from '../controllers/aboutController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/about', getAbout);
router.post('/about', requireAuth, uploadAboutImage, handleAboutUploadError, postAbout);
router.get('/about/:param', findAboutOrSearch);
// Support both PUT and PATCH methods for updating About
router.put('/about/:id', requireAuth, uploadAboutImage, handleAboutUploadError, updateAbout);
router.patch('/about/:id', requireAuth, uploadAboutImage, handleAboutUploadError, updateAbout);
// Allow updating the latest/single About document without specifying ID
router.patch('/about', requireAuth, uploadAboutImage, handleAboutUploadError, updateLatestAbout);
router.delete('/about/:id', requireAuth, deleteAbout);

export default router;