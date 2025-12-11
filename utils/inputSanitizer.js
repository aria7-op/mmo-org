/**
 * Input sanitization utilities to prevent NoSQL injection and XSS attacks
 */

/**
 * Sanitize string input to prevent NoSQL injection
 * Removes MongoDB operators and dangerous characters
 * @param {any} input - Input to sanitize
 * @returns {any} - Sanitized input
 */
export const sanitizeNoSQL = (input) => {
  if (input === null || input === undefined) {
    return input;
  }

  // If it's an object, recursively sanitize
  if (typeof input === 'object' && !Array.isArray(input) && !(input instanceof Date)) {
    const sanitized = {};
    for (const key in input) {
      if (input.hasOwnProperty(key)) {
        // Block MongoDB operators
        if (key.startsWith('$')) {
          console.warn(`⚠️  Blocked MongoDB operator in input: ${key}`);
          continue; // Skip this key
        }
        sanitized[key] = sanitizeNoSQL(input[key]);
      }
    }
    return sanitized;
  }

  // If it's an array, sanitize each element
  if (Array.isArray(input)) {
    return input.map(item => sanitizeNoSQL(item));
  }

  // If it's a string, check for dangerous patterns
  if (typeof input === 'string') {
    // Remove null bytes
    let sanitized = input.replace(/\0/g, '');
    
    // Check for MongoDB operator injection attempts
    const dangerousPatterns = [
      /\$where/i,
      /\$ne/i,
      /\$gt/i,
      /\$gte/i,
      /\$lt/i,
      /\$lte/i,
      /\$in/i,
      /\$nin/i,
      /\$regex/i,
      /\$exists/i,
      /\$type/i,
      /\$mod/i,
      /\$size/i,
      /\$all/i,
      /\$elemMatch/i,
      /\$text/i,
      /\$search/i,
      /\$meta/i,
      /javascript:/i,
      /on\w+\s*=/i, // Event handlers like onclick=
      /<script/i,
      /<\/script>/i
    ];

    for (const pattern of dangerousPatterns) {
      if (pattern.test(sanitized)) {
        console.warn(`⚠️  Blocked dangerous pattern in input: ${pattern}`);
        sanitized = sanitized.replace(pattern, '');
      }
    }

    return sanitized;
  }

  // Return other types as-is (numbers, booleans, etc.)
  return input;
};

/**
 * Sanitize query parameters to prevent NoSQL injection
 * @param {object} query - Query object to sanitize
 * @returns {object} - Sanitized query
 */
export const sanitizeQuery = (query) => {
  if (!query || typeof query !== 'object') {
    return {};
  }

  // Handle case where query might be a special object (like Express 5 query)
  // Check if it has hasOwnProperty method
  const hasOwnProperty = typeof query.hasOwnProperty === 'function' || 
                         Object.prototype.hasOwnProperty.call(query, 'hasOwnProperty');

  const sanitized = {};
  
  // Use Object.keys for safer iteration (works with Express 5 read-only objects)
  const keys = Object.keys(query);
  for (const key of keys) {
    // Block MongoDB operators in keys
    if (key.startsWith('$')) {
      console.warn(`⚠️  Blocked MongoDB operator in query key: ${key}`);
      continue;
    }
    
    try {
      const value = query[key];
      sanitized[key] = sanitizeNoSQL(value);
    } catch (error) {
      // If we can't access the value, skip it
      console.warn(`⚠️  Could not sanitize query key: ${key}`);
    }
  }

  return sanitized;
};

/**
 * Sanitize request body to prevent NoSQL injection
 * @param {object} body - Request body to sanitize
 * @returns {object} - Sanitized body
 */
export const sanitizeBody = (body) => {
  return sanitizeNoSQL(body);
};

/**
 * Escape regex special characters to prevent regex injection
 * @param {string} str - String to escape
 * @returns {string} - Escaped string
 */
export const escapeRegex = (str) => {
  if (typeof str !== 'string') {
    return str;
  }
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

/**
 * Validate and sanitize MongoDB ObjectId
 * @param {string} id - ID to validate
 * @returns {string|null} - Validated ID or null
 */
export const sanitizeObjectId = (id) => {
  if (!id || typeof id !== 'string') {
    return null;
  }
  
  // MongoDB ObjectId is 24 hex characters
  if (/^[0-9a-fA-F]{24}$/.test(id)) {
    return id;
  }
  
  return null;
};

/**
 * Sanitize filename to prevent path traversal
 * @param {string} filename - Filename to sanitize
 * @returns {string} - Sanitized filename
 */
export const sanitizeFilename = (filename) => {
  if (typeof filename !== 'string') {
    return '';
  }

  // Remove path traversal attempts
  let sanitized = filename.replace(/\.\./g, '');
  sanitized = sanitized.replace(/[\/\\]/g, '_');
  
  // Remove null bytes
  sanitized = sanitized.replace(/\0/g, '');
  
  // Remove dangerous characters
  sanitized = sanitized.replace(/[<>:"|?*\x00-\x1f]/g, '');
  
  // Limit length
  if (sanitized.length > 255) {
    sanitized = sanitized.substring(0, 255);
  }

  return sanitized;
};

export default {
  sanitizeNoSQL,
  sanitizeQuery,
  sanitizeBody,
  escapeRegex,
  sanitizeObjectId,
  sanitizeFilename
};


