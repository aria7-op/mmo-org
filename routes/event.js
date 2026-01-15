import express from "express";
import {getAllEvents, postEvent, findEventOrSearch, updateEvent, updateEventStatus, deleteevent, uploadEventsImage, handleEventsUploadError, incrementEventView, incrementEventLike, incrementEventShare} from '../controllers/eventController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validate, validationSchemas, paramValidations } from '../middleware/validationMiddleware.js';

const router = express.Router();

router.get('/events', getAllEvents);
router.post('/events', 
  requireAuth, 
  // validate(validationSchemas.event), // Validation disabled
  // Note: fileValidations removed - multer handles validation and uploadFields accepts both 'image' and 'imageFile'
  uploadEventsImage, 
  handleEventsUploadError, 
  postEvent
);
router.get('/events/:param', findEventOrSearch);
router.put('/events/:id', 
  requireAuth, 
  validate([paramValidations.objectId('id')]), // Only validate ID, not event data
  // Note: fileValidations removed - multer handles validation and uploadFields accepts both 'image' and 'imageFile'
  uploadEventsImage, 
  handleEventsUploadError, 
  updateEvent
);
router.patch('/events/:id/status', requireAuth, updateEventStatus);
router.delete('/events/:id', requireAuth, validate([paramValidations.objectId('id')]), deleteevent);
router.post('/events/:id/view', incrementEventView);
router.post('/events/:id/like', incrementEventLike);
router.post('/events/:id/share', incrementEventShare);

export default router;