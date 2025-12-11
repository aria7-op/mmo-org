import csrf from 'csrf';
import crypto from 'crypto';

// Initialize CSRF token generator
const tokens = new csrf();

// Generate a secret for CSRF tokens (use environment variable or generate one)
const getSecret = () => {
  if (process.env.CSRF_SECRET) {
    return process.env.CSRF_SECRET;
  }
  // Generate a secret if not set (should be set in production)
  console.warn('⚠️  CSRF_SECRET not set in environment variables. Using generated secret (not recommended for production).');
  return crypto.randomBytes(32).toString('hex');
};

let csrfSecret = getSecret();

// Middleware to generate CSRF token
export const generateCsrfToken = (req, res, next) => {
  // Skip CSRF for GET, HEAD, OPTIONS requests
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  // Generate token
  const token = tokens.create(csrfSecret);
  
  // Store token in session or return in response header
  // For stateless APIs, we'll use a cookie-based approach
  res.cookie('XSRF-TOKEN', token, {
    httpOnly: false, // Must be readable by JavaScript for header
    secure: process.env.NODE_ENV === 'production', // HTTPS only in production
    sameSite: 'strict', // CSRF protection
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  });

  // Also set in response header
  res.setHeader('X-CSRF-Token', token);
  
  next();
};

// Middleware to verify CSRF token
export const verifyCsrfToken = (req, res, next) => {
  // Skip CSRF for GET, HEAD, OPTIONS requests
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  // Skip CSRF for webhook endpoints (they use signature verification instead)
  const webhookPaths = ['/stripe/webhook', '/bck/stripe/webhook'];
  if (webhookPaths.some(path => req.path.includes(path))) {
    return next();
  }

  // Get token from header, body, or query
  const token = req.headers['x-csrf-token'] || 
                req.headers['xsrf-token'] ||
                req.body?._csrf ||
                req.query?._csrf;

  // Get token from cookie (set by generateCsrfToken)
  const cookieToken = req.cookies?.['XSRF-TOKEN'];

  // Verify token
  if (!token || !tokens.verify(csrfSecret, token)) {
    // If cookie token exists, verify it matches
    if (cookieToken && tokens.verify(csrfSecret, cookieToken)) {
      // Token from cookie is valid, check if it matches the provided token
      if (token === cookieToken) {
        return next();
      }
    }

    return res.status(403).json({
      success: false,
      message: 'Invalid CSRF token. Please refresh the page and try again.',
      error: 'CSRF token validation failed'
    });
  }

  next();
};

// Combined CSRF middleware (generate for GET, verify for others)
export const csrfMiddleware = [generateCsrfToken, verifyCsrfToken];

export default {
  generateCsrfToken,
  verifyCsrfToken,
  csrfMiddleware
};

