import express from "express";
import {getAllUser, postNewUser, findUser, updateUser, deleteusers, uploadUsersImage, handleUsersUploadError} from '../controllers/usersController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/users', getAllUser);
router.post('/user', requireAuth, uploadUsersImage, handleUsersUploadError, postNewUser);
router.post('/user/simple', requireAuth, postNewUser);
router.get('/user/:param', findUser);
router.put('/user/:id', requireAuth, uploadUsersImage, handleUsersUploadError, updateUser);
router.delete('/user/:id', requireAuth, deleteusers);

export default router;