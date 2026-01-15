import express from 'express';
import { submitApplication, listApplications, getApplicationById, updateApplicationStatus } from '../controllers/opportunityApplicationsController.js';
import { uploadDocument, handleUploadError } from '../middleware/imageUpload.js';

const router = express.Router();

// Apply to a specific opportunity
router.post('/opportunity/:id/apply', uploadDocument('resume', 'applications'), handleUploadError, (req, res, next) => {
  req.body = { ...(req.body || {}), opportunityId: req.params.id };
  next();
}, submitApplication);

// General job application (no specific opportunity required)
router.post('/jobs/apply', uploadDocument('resume', 'applications'), handleUploadError, submitApplication);

// List applications (admin only - requires auth)
router.get('/opportunity-applications', listApplications);

// Get single application
router.get('/opportunity-applications/:id', getApplicationById);

// Update application status
router.patch('/opportunity-applications/:id/status', updateApplicationStatus);

export default router;

