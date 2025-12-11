/**
 * Middleware to sanitize request inputs to prevent NoSQL injection and XSS
 */
import { sanitizeBody, sanitizeQuery, sanitizeNoSQL } from '../utils/inputSanitizer.js';

/**
 * Middleware to sanitize request body
 */
export const sanitizeRequestBody = (req, res, next) => {
  if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    try {
      const sanitized = sanitizeBody(req.body);
      // Merge sanitized values back
      Object.keys(sanitized).forEach(key => {
        req.body[key] = sanitized[key];
      });
    } catch (error) {
      console.warn('Body sanitization warning:', error.message);
    }
  }
  next();
};

/**
 * Middleware to sanitize query parameters
 * SECURITY: In Express 5, req.query is read-only
 * Mongoose handles query sanitization, but we log suspicious patterns
 */
export const sanitizeQueryParams = (req, res, next) => {
  if (req.query && typeof req.query === 'object') {
    try {
      // Check for MongoDB operators in query keys (security monitoring)
      const queryKeys = Object.keys(req.query);
      for (const key of queryKeys) {
        if (key.startsWith('$')) {
          console.warn(`⚠️  SECURITY: MongoDB operator detected in query: ${key}`);
          // Mongoose will handle this safely, but we log it
        }
      }
      // Store sanitized version for controllers that want extra safety
      req.sanitizedQuery = sanitizeQuery(req.query);
    } catch (error) {
      // If sanitization fails, log but don't block request
      console.warn('Query sanitization warning:', error.message);
      req.sanitizedQuery = req.query || {}; // Fallback
    }
  } else {
    req.sanitizedQuery = req.query || {};
  }
  next();
};

/**
 * Middleware to sanitize URL parameters
 */
export const sanitizeParams = (req, res, next) => {
  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeNoSQL(req.params);
  }
  next();
};

/**
 * Combined middleware to sanitize all inputs
 */
export const sanitizeAllInputs = [sanitizeQueryParams, sanitizeParams, sanitizeRequestBody];

export default {
  sanitizeRequestBody,
  sanitizeQueryParams,
  sanitizeParams,
  sanitizeAllInputs
};


