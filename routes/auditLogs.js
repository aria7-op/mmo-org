import express from 'express';
import { 
    getAllAuditLogs, 
    getAuditLogById, 
    getAuditLogStats, 
    deleteOldAuditLogs,
    deleteViewAuditLogs
} from '../controllers/auditLogController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Get all audit logs with filtering and pagination
router.get('/', requireAuth, getAllAuditLogs);

// Get audit log statistics (must come before /:id route)
router.get('/stats', requireAuth, getAuditLogStats);

// Delete old audit logs (cleanup)
router.delete('/cleanup', requireAuth, deleteOldAuditLogs);

// Delete all VIEW audit logs
router.delete('/view', requireAuth, deleteViewAuditLogs);

// Get audit log by ID (must come after specific routes)
router.get('/:id', requireAuth, getAuditLogById);

export default router;