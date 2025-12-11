import express from 'express';
import { submitApplication, listApplications } from '../controllers/opportunityApplicationsController.js';
import { uploadSingle, handleUploadError } from '../middleware/imageUpload.js';

const router = express.Router();

// Apply to a specific opportunity
router.post('/opportunity/:id/apply', uploadSingle('resume', 'applications'), handleUploadError, (req, res, next) => {
  req.body = { ...(req.body || {}), opportunityId: req.params.id };
  next();
}, submitApplication);

// General job application (no specific opportunity required)
router.post('/jobs/apply', uploadSingle('resume', 'applications'), handleUploadError, submitApplication);

// List applications (admin only - requires auth)
router.get('/opportunity-applications', listApplications);

export default router;

