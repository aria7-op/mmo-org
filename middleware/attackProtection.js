// Comprehensive Attack Protection Middleware
// Prevents unauthorized post creation and website crashes

import rateLimit from 'express-rate-limit';
import usersModel from '../models/usersModel.js';
import { logAttack, logSecurityEvent, detectAttackType } from './attackLogger.js';

// Track suspicious IPs
const suspiciousIPs = new Map();
const blockedIPs = new Set();

// Track request patterns per IP for intelligent rate limiting
const requestPatterns = new Map();

// Clean up old entries every hour
setInterval(() => {
  const now = Date.now();
  for (const [ip, data] of suspiciousIPs.entries()) {
    if (now - data.lastSeen > 3600000) { // 1 hour
      suspiciousIPs.delete(ip);
    }
  }
  // Clean up request patterns older than 1 hour
  for (const [ip, pattern] of requestPatterns.entries()) {
    // Remove requests older than 1 hour
    pattern.requests = pattern.requests.filter(timestamp => now - timestamp < 3600000);
    if (pattern.requests.length === 0) {
      requestPatterns.delete(ip);
    }
  }
}, 3600000);

/**
 * Intelligent rate limiter that distinguishes between normal browsing and attacks
 * - Normal users: Requests with gaps > 2 minutes are treated as new sessions
 * - Attacks: Only very rapid bursts trigger rate limiting
 * - Frontend makes many requests on page load, so limits are high
 */
const isAttackPattern = (ip, method) => {
  const now = Date.now();
  const SESSION_GAP = 2 * 60 * 1000; // 2 minutes - if gap is larger, treat as new session
  const BURST_WINDOW = 60 * 1000; // 1 minute window for burst detection
  const MAX_BURST_REQUESTS = 200; // Max requests in 1 minute (very high for normal browsing)
  const MAX_WRITE_BURST = 20; // Max write operations in 1 minute (increased for normal use)
  
  if (!requestPatterns.has(ip)) {
    requestPatterns.set(ip, {
      requests: [],
      writeRequests: [],
      lastRequestTime: 0
    });
  }
  
  const pattern = requestPatterns.get(ip);
  const timeSinceLastRequest = now - pattern.lastRequestTime;
  
  // If gap > 2 minutes, reset pattern (new session)
  if (timeSinceLastRequest > SESSION_GAP) {
    pattern.requests = [];
    pattern.writeRequests = [];
  }
  
  // Add current request
  pattern.requests.push(now);
  pattern.lastRequestTime = now;
  
  // Remove requests older than BURST_WINDOW
  pattern.requests = pattern.requests.filter(timestamp => now - timestamp < BURST_WINDOW);
  
  // Check for write operations
  const isWriteOperation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);
  if (isWriteOperation) {
    pattern.writeRequests.push(now);
    pattern.writeRequests = pattern.writeRequests.filter(timestamp => now - timestamp < BURST_WINDOW);
    
    // Only block excessive write operations (20+ per minute = clear attack)
    if (pattern.writeRequests.length > MAX_WRITE_BURST) {
      return true;
    }
  }
  
  // Only block truly excessive patterns (200+ requests per minute = clear attack)
  if (pattern.requests.length > MAX_BURST_REQUESTS) {
    return true;
  }
  
  return false;
};

/**
 * Smart rate limiter middleware that only blocks attack patterns
 */
export const writeOperationLimiter = (req, res, next) => {
  // Skip for health checks and OPTIONS
  if (req.path === '/api/health' || req.path === '/bck/health' || req.path === '/health' || req.method === 'OPTIONS') {
    return next();
  }
  
  // Only apply to write operations
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    return next();
  }
  
  const ip = req.ip || 
             req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
             req.headers['x-real-ip'] ||
             req.connection?.remoteAddress ||
             req.socket?.remoteAddress ||
             'unknown';
  
  // Check if this is an attack pattern
  if (isAttackPattern(ip, req.method)) {
    // Mark IP as suspicious
    if (!suspiciousIPs.has(ip)) {
      suspiciousIPs.set(ip, { count: 0, lastSeen: Date.now(), blocked: false });
    }
    const ipData = suspiciousIPs.get(ip);
    ipData.count++;
    ipData.lastSeen = Date.now();
    
    // Block IP if too many violations
    if (ipData.count >= 5) {
      blockedIPs.add(ip);
      ipData.blocked = true;
      logAttack(req, 'RATE_LIMIT_VIOLATION', {
        message: `IP ${ip} blocked due to excessive write operations`,
        violationCount: ipData.count
      });
      console.error(`🚨 SECURITY ALERT: IP ${ip} has been BLOCKED due to excessive write operations`);
    } else {
      logAttack(req, 'RATE_LIMIT_VIOLATION', {
        message: `Rate limit exceeded for write operations`,
        violationCount: ipData.count
      });
    }
    
    // Set CORS headers
    const origin = req.headers.origin;
    const allowedOrigins = [
      'https://nationalmuseum.af',
      'http://nationalmuseum.af',
      'https://sms.ariadelta.af',
      'http://sms.ariadelta.af',
      'https://museum.khwanzay.school',
      'http://museum.khwanzay.school',
    ];
    
    if (origin && allowedOrigins.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, X-Device-Id, X-Device-Model, X-Browser-Fingerprint, X-Hardware-Serial');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    
    return res.status(429).json({
      success: false,
      message: 'Too many write operations from this IP. Please try again later.',
      error: 'Rate limit exceeded'
    });
  }
  
  // Normal request, allow it
  next();
};

// IP blocking middleware
export const ipBlocking = (req, res, next) => {
  // Skip IP blocking for OPTIONS (preflight) requests - CORS needs these to pass
  if (req.method === 'OPTIONS') {
    return next();
  }
  
  const ip = req.ip || 
             req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
             req.headers['x-real-ip'] ||
             req.connection?.remoteAddress ||
             req.socket?.remoteAddress ||
             'unknown';
  
  // Check if IP is blocked
  if (blockedIPs.has(ip)) {
    logAttack(req, 'BLOCKED_IP_ACCESS', {
      message: `Blocked IP ${ip} attempted access`
    });
    console.error(`🚨 BLOCKED IP attempted access: ${ip} - ${req.method} ${req.path}`);
    return res.status(403).json({
      success: false,
      message: 'Access denied - IP address has been blocked due to suspicious activity',
      error: 'Forbidden'
    });
  }
  
  // Check if IP is suspicious
  if (suspiciousIPs.has(ip)) {
    const ipData = suspiciousIPs.get(ip);
    if (ipData.blocked) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - IP address has been blocked',
        error: 'Forbidden'
      });
    }
  }
  
  next();
};

// Request size limiting middleware
export const requestSizeLimiter = (req, res, next) => {
  // Skip size limiting for OPTIONS (preflight) requests
  if (req.method === 'OPTIONS') {
    return next();
  }
  
  const contentLength = parseInt(req.headers['content-length'] || '0');
  const maxSize = 10 * 1024 * 1024; // 10MB
  
  if (contentLength > maxSize) {
    const ip = req.ip || req.headers['x-forwarded-for']?.split(',')[0]?.trim() || 'unknown';
    logAttack(req, 'LARGE_PAYLOAD', {
      message: `Large request blocked - Size: ${contentLength} bytes`,
      size: contentLength,
      maxSize: maxSize
    });
    console.error(`🚨 SECURITY: Large request blocked from IP ${ip} - Size: ${contentLength} bytes`);
    
    // Mark as suspicious
    if (!suspiciousIPs.has(ip)) {
      suspiciousIPs.set(ip, { count: 0, lastSeen: Date.now(), blocked: false });
    }
    suspiciousIPs.get(ip).count++;
    
    return res.status(413).json({
      success: false,
      message: 'Request payload too large',
      error: 'Payload size limit exceeded'
    });
  }
  
  next();
};

// Role-based access control for write operations
export const requireAdminForWrite = async (req, res, next) => {
  try {
    // Check if user is authenticated
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required for this operation',
        error: 'Unauthorized'
      });
    }
    
    // Get fresh user data from database
    const user = await usersModel.findById(req.user._id).select('role username email');
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found',
        error: 'Unauthorized'
      });
    }
    
    // Check if user has admin role
    if (user.role !== 'admin' && user.role !== 'superadmin') {
      const ip = req.ip || req.headers['x-forwarded-for']?.split(',')[0]?.trim() || 'unknown';
      
      // Log the unauthorized access attempt
      logAttack(req, 'UNAUTHORIZED_ACCESS', {
        message: `Non-admin user attempted write operation`,
        user: {
          id: user._id.toString(),
          username: user.username,
          email: user.email,
          role: user.role
        },
        attemptedOperation: `${req.method} ${req.path}`
      });
      
      console.error(`🚨 SECURITY ALERT: Non-admin user ${user.username} (${user.email}) attempted write operation from IP ${ip}`);
      console.error(`   Path: ${req.method} ${req.path}`);
      
      // Mark IP as suspicious
      if (!suspiciousIPs.has(ip)) {
        suspiciousIPs.set(ip, { count: 0, lastSeen: Date.now(), blocked: false });
      }
      suspiciousIPs.get(ip).count++;
      
      return res.status(403).json({
        success: false,
        message: 'Access denied - Admin privileges required',
        error: 'Forbidden'
      });
    }
    
    // Log admin action
    console.log(`✅ Admin action: ${user.username} (${user.role}) - ${req.method} ${req.path}`);
    
    next();
  } catch (error) {
    console.error('Error in requireAdminForWrite:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during authorization check',
      error: 'Internal server error'
    });
  }
};

// Content validation middleware
export const validateContentCreation = (req, res, next) => {
  const ip = req.ip || req.headers['x-forwarded-for']?.split(',')[0]?.trim() || 'unknown';
  
  // Check for suspicious patterns in request body
  const bodyStr = JSON.stringify(req.body || {});
  
  // Block common attack patterns
  const attackPatterns = [
    /<script/i,
    /javascript:/i,
    /onerror=/i,
    /onload=/i,
    /eval\(/i,
    /expression\(/i,
    /\$where/i,
    /\$ne/i,
    /\$gt/i,
    /\.\.\//i,
    /\.\.\\/i,
    /union.*select/i,
    /drop.*table/i,
    /delete.*from/i,
    /insert.*into/i,
  ];
  
  // Detect attack type
  const detectedAttacks = [];
  for (const pattern of attackPatterns) {
    if (pattern.test(bodyStr)) {
      // Determine attack type
      if (pattern.source.includes('script') || pattern.source.includes('javascript') || pattern.source.includes('onerror')) {
        detectedAttacks.push('XSS');
      } else if (pattern.source.includes('$where') || pattern.source.includes('$ne') || pattern.source.includes('$gt')) {
        detectedAttacks.push('NOSQL_INJECTION');
      } else if (pattern.source.includes('\\.\\.')) {
        detectedAttacks.push('PATH_TRAVERSAL');
      } else if (pattern.source.includes('eval') || pattern.source.includes('expression')) {
        detectedAttacks.push('CODE_INJECTION');
      } else {
        detectedAttacks.push('MALICIOUS_PATTERN');
      }
      
      // Log the attack
      logAttack(req, detectedAttacks.length > 0 ? detectedAttacks : ['MALICIOUS_PATTERN'], {
        message: `Attack pattern detected: ${pattern.source}`,
        pattern: pattern.source,
        bodyPreview: bodyStr.substring(0, 200)
      });
      
      console.error(`🚨 SECURITY ALERT: Attack pattern detected from IP ${ip}`);
      console.error(`   Attack Type: ${detectedAttacks.join(', ')}`);
      console.error(`   Pattern: ${pattern.source}`);
      console.error(`   Path: ${req.method} ${req.path}`);
      
      // Mark IP as suspicious
      if (!suspiciousIPs.has(ip)) {
        suspiciousIPs.set(ip, { count: 0, lastSeen: Date.now(), blocked: false });
      }
      suspiciousIPs.get(ip).count += 2; // More severe violation
      
      // Block if too many violations
      if (suspiciousIPs.get(ip).count >= 3) {
        blockedIPs.add(ip);
        suspiciousIPs.get(ip).blocked = true;
        logAttack(req, 'IP_BLOCKED', {
          message: `IP ${ip} blocked due to multiple attack patterns`,
          violationCount: suspiciousIPs.get(ip).count
        });
        console.error(`🚨 IP ${ip} has been BLOCKED due to attack patterns`);
      }
      
      return res.status(400).json({
        success: false,
        message: 'Invalid request - suspicious content detected',
        error: 'Bad Request'
      });
    }
  }
  
  // Validate required fields for content creation
  // COMMENTED OUT FOR DEVELOPMENT/TESTING - Causes issues with multipart/form-data
  // if (req.method === 'POST' && (req.path.includes('/articles') || req.path.includes('/news'))) {
  //   // Handle multipart/form-data where data is in req.body.data as JSON string
  //   let title = req.body.title;
  //   if (!title && req.body.data) {
  //     try {
  //       const parsedData = typeof req.body.data === 'string' ? JSON.parse(req.body.data) : req.body.data;
  //       title = parsedData.title;
  //     } catch (e) {
  //       // If parsing fails, continue without validation
  //     }
  //   }
  //   if (!title && !title?.en) {
  //     return res.status(400).json({
  //       success: false,
  //       message: 'Title is required',
  //       error: 'Validation error'
  //     });
  //   }
  //   
  //   // Limit content length
  //   const contentLength = JSON.stringify(req.body).length;
  //   if (contentLength > 500000) { // 500KB max
  //     console.error(`🚨 SECURITY: Large content payload from IP ${ip} - ${contentLength} bytes`);
  //     return res.status(413).json({
  //       success: false,
  //       message: 'Content payload too large',
  //       error: 'Payload size limit exceeded'
  //     });
  //   }
  // }
  
  next();
};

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

// Security monitoring middleware
export const securityMonitoring = (req, res, next) => {
  const ip = req.ip || req.headers['x-forwarded-for']?.split(',')[0]?.trim() || 'unknown';
  const method = req.method;
  const path = req.path;
  
  // Skip monitoring for public endpoints
  if (isPublicEndpoint(path)) {
    return next();
  }
  
  // Monitor write operations
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    // Detect attack types
    const attackTypes = detectAttackType(req, req.body, req.query);
    
    if (attackTypes.length > 0) {
      logAttack(req, attackTypes, {
        message: `Suspicious write operation detected`,
        operation: `${method} ${path}`
      });
    } else {
      // Log legitimate write operations
      logSecurityEvent('WRITE_OPERATION', {
        method,
        path,
        ip,
        user: req.user ? req.user.username : 'unauthenticated'
      });
    }
    
    console.log(`🔒 Write operation: ${method} ${path} from IP: ${ip}`);
    
    // Check for suspicious activity
    if (suspiciousIPs.has(ip)) {
      const ipData = suspiciousIPs.get(ip);
      console.warn(`⚠️  Suspicious IP activity: ${ip} (${ipData.count} violations)`);
    }
  }
  
  next();
};

// Get blocked IPs (for admin monitoring)
export const getBlockedIPs = () => {
  return Array.from(blockedIPs);
};

// Get suspicious IPs (for admin monitoring)
export const getSuspiciousIPs = () => {
  const result = [];
  for (const [ip, data] of suspiciousIPs.entries()) {
    result.push({
      ip,
      violations: data.count,
      blocked: data.blocked,
      lastSeen: new Date(data.lastSeen).toISOString()
    });
  }
  return result;
};

