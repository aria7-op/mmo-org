// Comprehensive Attack Logger
// Logs all attack attempts with detailed information for monitoring

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { recordDeviceThreatEvent } from '../services/deviceSecurityService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Attack log file
const attackLogFile = path.join(logsDir, 'attack-log.jsonl');
const securityLogFile = path.join(logsDir, 'security-log.jsonl');

// Legitimate public endpoints that don't require authentication
const PUBLIC_ENDPOINTS = [
  '/visitor-tracking/track',
  '/visitor-tracking',
  '/contact',
  '/newsletter/subscribe',
  '/newsletter/unsubscribe',
  '/tickets',
  '/tickets/verify',
  '/recaptcha',
  '/captcha',
  '/verify-captcha',
  '/donate',
  '/stripe/webhook',
  '/health',
  '/api/health',
  '/bck/health'
];

// Check if endpoint is a legitimate public endpoint
const isPublicEndpoint = (path) => {
  return PUBLIC_ENDPOINTS.some(endpoint => path.includes(endpoint));
};

// Attack type detection
export const detectAttackType = (req, body, query) => {
  const attackTypes = [];
  const bodyStr = JSON.stringify(body || {});
  const queryStr = JSON.stringify(query || {});
  const pathStr = req.path || '';
  const urlStr = req.originalUrl || req.url || '';
  
  // SQL/NoSQL Injection
  if (/\$ne|\$gt|\$lt|\$where|\$or|\$and|\$regex|\$exists/i.test(bodyStr + queryStr)) {
    attackTypes.push('NOSQL_INJECTION');
  }
  
  // XSS
  if (/<script|javascript:|onerror=|onload=|eval\(/i.test(bodyStr + queryStr)) {
    attackTypes.push('XSS');
  }
  
  // Path Traversal
  if (/\.\.\/|\.\.\\|etc\/passwd|windows\\system32/i.test(urlStr + bodyStr + queryStr)) {
    attackTypes.push('PATH_TRAVERSAL');
  }
  
  // Command Injection
  if (/;.*ls|;.*cat|;.*rm|`.*`|\$\(.*\)|&&.*whoami/i.test(bodyStr + queryStr)) {
    attackTypes.push('COMMAND_INJECTION');
  }
  
  // Authentication Bypass - only check if NOT a public endpoint
  // COMMENTED OUT FOR DEVELOPMENT/TESTING - Too many false positives
  // if ((req.method === 'POST' || req.method === 'PUT' || req.method === 'DELETE') && 
  //     (!req.headers.authorization || !req.user) &&
  //     !isPublicEndpoint(pathStr)) {
  //   attackTypes.push('AUTH_BYPASS');
  // }
  
  // Unauthorized Access
  if (req.user && req.user.role !== 'admin' && 
      ['POST', 'PUT', 'DELETE'].includes(req.method) &&
      (pathStr.includes('/articles') || pathStr.includes('/news') || 
       pathStr.includes('/exhibitions') || pathStr.includes('/gallery'))) {
    attackTypes.push('UNAUTHORIZED_ACCESS');
  }
  
  // Rate Limit Violation
  // (This will be detected by rate limiter)
  
  // Large Payload
  const contentLength = parseInt(req.headers['content-length'] || '0');
  if (contentLength > 5000000) { // 5MB
    attackTypes.push('LARGE_PAYLOAD');
  }
  
  // Suspicious Headers
  // COMMENTED OUT FOR DEVELOPMENT/TESTING - curl is normal for testing
  // if (req.headers['user-agent'] && 
  //     (/curl|wget|python|scanner|bot|crawler/i.test(req.headers['user-agent']) && 
  //      !/Mozilla|Chrome|Firefox|Safari|Edge/i.test(req.headers['user-agent']))) {
  //   attackTypes.push('SUSPICIOUS_USER_AGENT');
  // }
  
  // Mass Assignment
  if (body && (body.role === 'admin' || body.isAdmin === true || body.permissions)) {
    attackTypes.push('MASS_ASSIGNMENT');
  }
  
  // Only return attack types if any were detected, otherwise return empty array
  return attackTypes;
};

// Log attack attempt
export const logAttack = (req, attackType, details = {}) => {
  // Normalize attackType to always be an array
  const attackTypes = Array.isArray(attackType) ? attackType : [attackType];
  
  const timestamp = new Date().toISOString();
  const ip = req.ip || 
             req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
             req.headers['x-real-ip'] ||
             req.connection?.remoteAddress ||
             req.socket?.remoteAddress ||
             'unknown';
  
  const logEntry = {
    timestamp,
    attackType: attackTypes,
    ip,
    method: req.method,
    path: req.path,
    originalUrl: req.originalUrl || req.url,
    userAgent: req.headers['user-agent'] || 'unknown',
    origin: req.headers.origin || 'unknown',
    referer: req.headers.referer || 'unknown',
    user: req.user ? {
      id: req.user._id,
      username: req.user.username,
      role: req.user.role
    } : null,
    body: req.body ? JSON.stringify(req.body).substring(0, 500) : null, // Limit body size
    query: req.query ? JSON.stringify(req.query) : null,
    headers: {
      'content-type': req.headers['content-type'],
      'content-length': req.headers['content-length'],
      'authorization': req.headers.authorization ? '***REDACTED***' : null
    },
    details,
    severity: attackTypes.includes('AUTH_BYPASS') || attackTypes.includes('UNAUTHORIZED_ACCESS') ? 'HIGH' : 'MEDIUM'
  };
  
  // Write to JSONL file (one JSON object per line)
  const logLine = JSON.stringify(logEntry) + '\n';
  fs.appendFileSync(attackLogFile, logLine, 'utf8');
  
  // Also log to console with emoji indicators
  const emoji = logEntry.severity === 'HIGH' ? '🚨' : '⚠️';
  console.error(`${emoji} ATTACK DETECTED: ${attackTypes.join(', ')}`);
  console.error(`   IP: ${ip}`);
  console.error(`   Method: ${req.method} ${req.path}`);
  console.error(`   User: ${req.user ? req.user.username + ' (' + req.user.role + ')' : 'Unauthenticated'}`);
  console.error(`   Time: ${timestamp}`);
  if (details.message) {
    console.error(`   Details: ${details.message}`);
  }
  console.error('   ' + '='.repeat(60));
  
  recordDeviceThreatEvent(req, logEntry).catch((err) => {
    console.error('Failed to record device threat state:', err);
  });
  
  return logEntry;
};

// Log security event (non-attack events)
export const logSecurityEvent = (event, details = {}) => {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    event,
    details
  };
  
  const logLine = JSON.stringify(logEntry) + '\n';
  fs.appendFileSync(securityLogFile, logLine, 'utf8');
  
  console.log(`🔒 SECURITY EVENT: ${event}`);
  if (details.message) {
    console.log(`   ${details.message}`);
  }
};

// Get attack logs (for admin monitoring)
export const getAttackLogs = (limit = 100) => {
  try {
    if (!fs.existsSync(attackLogFile)) {
      return [];
    }
    
    const fileContent = fs.readFileSync(attackLogFile, 'utf8');
    const lines = fileContent.trim().split('\n').filter(line => line.trim());
    const logs = lines.map(line => {
      try {
        return JSON.parse(line);
      } catch (e) {
        return null;
      }
    }).filter(log => log !== null);
    
    // Return most recent logs
    return logs.slice(-limit).reverse();
  } catch (error) {
    console.error('Error reading attack logs:', error);
    return [];
  }
};

// Get attack statistics
export const getAttackStats = () => {
  try {
    const logs = getAttackLogs(10000); // Get last 10k logs
    
    const stats = {
      total: logs.length,
      byType: {},
      byIP: {},
      byHour: {},
      recent: logs.slice(0, 50), // Last 50 attacks
      topAttackers: [],
      topAttackTypes: []
    };
    
    // Count by attack type
    logs.forEach(log => {
      log.attackType.forEach(type => {
        stats.byType[type] = (stats.byType[type] || 0) + 1;
      });
      
      // Count by IP
      stats.byIP[log.ip] = (stats.byIP[log.ip] || 0) + 1;
      
      // Count by hour
      const hour = new Date(log.timestamp).getHours();
      stats.byHour[hour] = (stats.byHour[hour] || 0) + 1;
    });
    
    // Top attackers
    stats.topAttackers = Object.entries(stats.byIP)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([ip, count]) => ({ ip, count }));
    
    // Top attack types
    stats.topAttackTypes = Object.entries(stats.byType)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([type, count]) => ({ type, count }));
    
    return stats;
  } catch (error) {
    console.error('Error generating attack stats:', error);
    return { total: 0, byType: {}, byIP: {}, recent: [] };
  }
};

