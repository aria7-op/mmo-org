import express from "express";
import { 
    getFocusAreas, 
    getFocusArea, 
    createFocusArea, 
    updateFocusArea, 
    deleteFocusArea,
    updateFocusAreaStatus,
    uploadFocusAreaImage,
    handleFocusAreaUploadError
,
    backfillFocusAreaStatus
} from '../controllers/focusAreaController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validate, paramValidations } from '../middleware/validationMiddleware.js';

const router = express.Router();

router.get('/', getFocusAreas);
router.get('/:id', getFocusArea);
router.post('/', 
    requireAuth, 
    ...uploadFocusAreaImage, 
    handleFocusAreaUploadError, 
    createFocusArea
);
router.put('/:id', 
    requireAuth, 
    validate([paramValidations.objectId('id')]), 
    ...uploadFocusAreaImage, 
    handleFocusAreaUploadError, 
    updateFocusArea
);
router.delete('/:id', requireAuth, validate([paramValidations.objectId('id')]), deleteFocusArea);
router.patch('/:id/status', requireAuth, validate([paramValidations.objectId('id')]), updateFocusAreaStatus);

// Temporary public backfill route (no auth) to set status on docs missing it
// WARNING: Exposing this publicly is unsafe. Revert after running once.
router.post('/backfill-status', backfillFocusAreaStatus);


export default router;

