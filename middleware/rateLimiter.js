import rateLimit, { ipKeyGenerator } from 'express-rate-limit';

// Track request patterns for intelligent rate limiting
const requestPatterns = new Map();

// Clean up old request patterns every hour
setInterval(() => {
  const now = Date.now();
  for (const [ip, pattern] of requestPatterns.entries()) {
    // Remove requests older than 1 hour
    pattern.requests = pattern.requests.filter(timestamp => now - timestamp < 3600000);
    if (pattern.requests.length === 0) {
      requestPatterns.delete(ip);
    }
  }
}, 3600000);

/**
 * Intelligent pattern detection - only blocks attack patterns, not normal browsing
 * - Normal users: Requests with gaps > 2 minutes are treated as new sessions
 * - Attacks: Only very rapid bursts (200+ requests per minute) trigger rate limiting
 * - Frontend makes 10-20+ requests on page load, so we need high limits
 */
const isAttackPattern = (ip, method) => {
  const now = Date.now();
  const SESSION_GAP = 2 * 60 * 1000; // 2 minutes - if gap is larger, treat as new session
  const BURST_WINDOW = 60 * 1000; // 1 minute window for burst detection
  const MAX_BURST_REQUESTS = 200; // Max requests in 1 minute (very high to allow normal browsing)
  
  if (!requestPatterns.has(ip)) {
    requestPatterns.set(ip, {
      requests: [],
      lastRequestTime: 0
    });
  }
  
  const pattern = requestPatterns.get(ip);
  const timeSinceLastRequest = now - pattern.lastRequestTime;
  
  // If gap > 2 minutes, reset pattern (new session - normal user returning)
  if (timeSinceLastRequest > SESSION_GAP) {
    pattern.requests = [];
  }
  
  // Add current request
  pattern.requests.push(now);
  pattern.lastRequestTime = now;
  
  // Remove requests older than BURST_WINDOW
  pattern.requests = pattern.requests.filter(timestamp => now - timestamp < BURST_WINDOW);
  
  // Only block truly excessive patterns (200+ requests per minute = clear attack)
  if (pattern.requests.length > MAX_BURST_REQUESTS) {
    return true;
  }
  
  return false;
};

// Helper function to set CORS headers on rate limit responses
const setCorsHeaders = (req, res) => {
  const origin = req.headers.origin;
  const allowedOrigins = [
    'https://mmo.org.af',
    'http://mmo.org.af',
    'https://backend.mmo.org.af',
    'http://backend.mmo.org.af',
    'https://mmo.arg.af',
    'http://mmo.arg.af',
    'https://admin.mmo.org.af',
    'http://admin.mmo.org.af',
    'https://www.mmo.org.af',
    'http://www.mmo.org.af',
    'https://nationalmuseum.af',
    'http://nationalmuseum.af',
    'https://sms.ariadelta.af',
    'http://sms.ariadelta.af',
    'https://m-admin.ariadelta.af',
    'http://m-admin.ariadelta.af',
    'https://museum.khwanzay.school',
    'http://museum.khwanzay.school',
    'http://31.97.70.79:2023',
    'http://31.97.70.79',
    'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:5173',
    'http://localhost:6548',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:3001',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:6548',
  ];
  
  // Add environment origins
  if (process.env.CORS_ORIGIN) {
    const envOrigins = process.env.CORS_ORIGIN.split(',').map(o => o.trim());
    allowedOrigins.push(...envOrigins);
  }
  
  // Check if origin is allowed
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  } else if (!origin) {
    // For no-origin requests (like static files), allow all
    res.setHeader('Access-Control-Allow-Origin', '*');
  }
  
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, Cache-Control, Pragma, X-Content-Encrypted, X-Skip-Audit-Log, X-CSRF-Token, XSRF-TOKEN, X-Device-Id, X-Device-Model, X-Browser-Fingerprint, X-Hardware-Serial');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
};

/**
 * Intelligent general rate limiter - only blocks attack patterns
 * Normal users can browse freely, only rapid bursts are blocked
 */
export const generalLimiter = (req, res, next) => {
  // Skip for health checks and OPTIONS
  if (req.path === '/api/health' || req.path === '/bck/health' || req.path === '/health' || req.method === 'OPTIONS') {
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
    // Set CORS headers
    setCorsHeaders(req, res);
    
    return res.status(429).json({
      success: false,
      message: 'Too many requests from this IP, please try again later.'
    });
  }
  
  // Normal request, allow it
  next();
};

// Strict rate limiter for authentication endpoints - 5 requests per 15 minutes
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 login attempts per windowMs
  message: {
    success: false,
    message: 'Too many login attempts from this IP, please try again after 15 minutes.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: ipKeyGenerator,
  // SECURITY: Count all attempts, not just failed ones (more secure)
  skipSuccessfulRequests: false,
  skipFailedRequests: false,
  // CRITICAL: Set CORS headers on rate limit responses
  handler: (req, res) => {
    setCorsHeaders(req, res);
    res.status(429).json({
      success: false,
      message: 'Too many login attempts from this IP, please try again after 15 minutes.'
    });
  }
});

// File upload rate limiter - 10 uploads per hour
export const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Limit each IP to 10 uploads per hour
  message: {
    success: false,
    message: 'Too many file uploads from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: ipKeyGenerator,
  handler: (req, res) => {
    setCorsHeaders(req, res);
    res.status(429).json({
      success: false,
      message: 'Too many file uploads from this IP, please try again later.'
    });
  }
});

// Search rate limiter - 30 searches per minute
export const searchLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // Limit each IP to 30 searches per minute
  message: {
    success: false,
    message: 'Too many search requests, please try again in a moment.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: ipKeyGenerator,
  handler: (req, res) => {
    setCorsHeaders(req, res);
    res.status(429).json({
      success: false,
      message: 'Too many search requests, please try again in a moment.'
    });
  }
});

// Contact form rate limiter - 3 submissions per hour
export const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // Limit each IP to 3 contact form submissions per hour
  message: {
    success: false,
    message: 'Too many contact form submissions from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: ipKeyGenerator,
  handler: (req, res) => {
    setCorsHeaders(req, res);
    res.status(429).json({
      success: false,
      message: 'Too many contact form submissions from this IP, please try again later.'
    });
  }
});

// Admin API rate limiter - 200 requests per 15 minutes
export const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // Limit each IP to 200 requests per windowMs
  message: {
    success: false,
    message: 'Too many admin requests from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: ipKeyGenerator,
  handler: (req, res) => {
    setCorsHeaders(req, res);
    res.status(429).json({
      success: false,
      message: 'Too many admin requests from this IP, please try again later.'
    });
  }
});


