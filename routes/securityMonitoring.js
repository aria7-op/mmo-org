// Security Monitoring API Endpoint
// Allows admins to view blocked IPs and suspicious activity

import express from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireAdminForWrite } from '../middleware/attackProtection.js';
import { getBlockedIPs, getSuspiciousIPs } from '../middleware/attackProtection.js';
import { getAttackLogs, getAttackStats } from '../middleware/attackLogger.js';

const router = express.Router();

// Get blocked IPs (Admin only)
router.get('/blocked-ips', requireAuth, requireAdminForWrite, (req, res) => {
  try {
    const blockedIPs = getBlockedIPs();
    res.status(200).json({
      success: true,
      data: {
        blockedIPs: blockedIPs,
        count: blockedIPs.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving blocked IPs',
      error: error.message
    });
  }
});

// Get suspicious IPs (Admin only)
router.get('/suspicious-ips', requireAuth, requireAdminForWrite, (req, res) => {
  try {
    const suspiciousIPs = getSuspiciousIPs();
    res.status(200).json({
      success: true,
      data: {
        suspiciousIPs: suspiciousIPs,
        count: suspiciousIPs.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving suspicious IPs',
      error: error.message
    });
  }
});

// Get attack logs (Admin only)
router.get('/attack-logs', requireAuth, requireAdminForWrite, (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const logs = getAttackLogs(limit);
    
    res.status(200).json({
      success: true,
      data: {
        logs: logs,
        count: logs.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving attack logs',
      error: error.message
    });
  }
});

// Get attack statistics (Admin only)
router.get('/attack-stats', requireAuth, requireAdminForWrite, (req, res) => {
  try {
    const stats = getAttackStats();
    
    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving attack statistics',
      error: error.message
    });
  }
});

export default router;

