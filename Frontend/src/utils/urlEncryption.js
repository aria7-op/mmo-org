import CryptoJS from 'crypto-js';

// Secret key for encryption (in production, this should be stored securely)
const SECRET_KEY = 'MMO_URL_ENCRYPTION_KEY_2024';

/**
 * Encrypt a URL path
 * @param {string} path - The URL path to encrypt
 * @returns {string} - Encrypted path
 */
export const encryptPath = (path) => {
  try {
    const encrypted = CryptoJS.AES.encrypt(path, SECRET_KEY).toString();
    
    // Convert to URL-safe base64
    const urlSafe = encrypted.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
    
    return urlSafe;
  } catch (error) {
    console.error('❌ Error encrypting path:', error);
    return path;
  }
};

/**
 * Decrypt a URL path
 * @param {string} encryptedPath - The encrypted URL path
 * @returns {string} - Decrypted path
 */
export const decryptPath = (encryptedPath) => {
  console.log('🔓 decryptPath input:', encryptedPath);
  try {
    // Convert back from URL-safe base64
    const base64 = encryptedPath.replace(/-/g, '+').replace(/_/g, '/');
    console.log('🔓 converted to base64:', base64);
    
    // Add proper padding
    let paddedBase64 = base64;
    const paddingLength = (4 - base64.length % 4) % 4;
    if (paddingLength > 0) {
      paddedBase64 = base64 + '='.repeat(paddingLength);
      console.log('🔓 padded base64:', paddedBase64);
    }
    
    const decrypted = CryptoJS.AES.decrypt(paddedBase64, SECRET_KEY);
    const result = decrypted.toString(CryptoJS.enc.Utf8);
    console.log('🔓 final decrypted result:', result);
    
    return result;
  } catch (error) {
    console.error('❌ Error decrypting path:', error);
    return encryptedPath;
  }
};

/**
 * Create an encrypted URL with query parameters
 * @param {string} path - Base path
 * @param {Object} params - Query parameters
 * @returns {string} - Encrypted URL
 */
export const createEncryptedURL = (path, params = {}) => {
  const urlData = {
    path,
    params,
    timestamp: Date.now()
  };
  
  const jsonString = JSON.stringify(urlData);
  return encryptPath(jsonString);
};

/**
 * Parse an encrypted URL
 * @param {string} encryptedURL - The encrypted URL
 * @returns {Object} - Parsed URL data { path, params, timestamp }
 */
export const parseEncryptedURL = (encryptedURL) => {
  try {
    const decrypted = decryptPath(encryptedURL);
    return JSON.parse(decrypted);
  } catch (error) {
    console.error('Error parsing encrypted URL:', error);
    return { path: encryptedURL, params: {}, timestamp: null };
  }
};

/**
 * Check if a path is encrypted
 * @param {string} path - The path to check
 * @returns {boolean} - True if encrypted
 */
export const isEncrypted = (path) => {
  // Encrypted paths typically don't contain slashes and are longer
  return !path.includes('/') && path.length > 20;
};

/**
 * Route mapping for common paths
 */
export const ROUTE_MAP = {
  '/': 'home',
  '/about': 'about',
  '/about/mission-vision': 'mission-vision',
  '/about/organization-profile': 'org-profile',
  '/about/strategic-units': 'strategic-units',
  '/about/board-directors': 'board-directors',
  '/about/executive-team': 'executive-team',
  '/about/organizational-structure': 'org-structure',
  '/about/internal-audit': 'internal-audit',
  '/about/psea': 'psea',
  '/about/grm-cfrm': 'grm-cfrm',
  '/what-we-do': 'what-we-do',
  '/what-we-do/focus-areas': 'focus-areas',
  '/what-we-do/geographic-coverage': 'geo-coverage',
  '/projects': 'projects',
  '/projects/ongoing': 'ongoing',
  '/projects/completed': 'completed',
  '/programs': 'programs',
  '/programs/sitc': 'sitc',
  '/programs/stay-in-afghanistan': 'stay-in-afghanistan',
  '/programs/emergency-response': 'emergency-response',
  '/resources': 'resources',
  '/resources/news-events': 'news-events',
  '/resources/reports': 'reports',
  '/resources/annual-reports': 'annual-reports',
  '/resources/success-stories': 'success-stories',
  '/resources/case-studies': 'case-studies',
  '/resources/rfq-rfp': 'rfq-rfp',
  '/resources/policies': 'policies',
  '/resources/jobs': 'jobs',
  '/competencies': 'competencies',
  '/stakeholders': 'stakeholders',
  '/contact': 'contact',
  '/volunteer': 'volunteer',
  '/donation': 'donation',
  '/terms-of-use': 'terms',
  '/privacy-policy': 'privacy',
  '/cookies-settings': 'cookies',
  '/ethics-compliance': 'ethics',
  '/complaints-feedback': 'complaints',
  '/search': 'search'
};

/**
 * Get encrypted route for a path
 * @param {string} path - The original path
 * @returns {string} - Encrypted route
 */
export const getEncryptedRoute = (path) => {
  console.log('🔗 getEncryptedRoute called with:', path);
  
  // Handle undefined/null path
  if (!path || typeof path !== 'string') {
    return '/';
  }
  
  // Check if path is already encrypted
  if (path.startsWith('/e/')) {
    console.log('🔗 Path is already encrypted, returning as-is');
    return path;
  }
  
  // Enable encryption for all routes
  const encrypted = encryptPath(path);
  const result = '/e/' + encrypted;
  console.log('🔗 getEncryptedRoute result:', result);
  
  return result;
};

/**
 * Get original path from encrypted route
 * @param {string} encryptedRoute - The encrypted route
 * @returns {string} - Original path
 */
// Test function to verify encryption/decryption
export const testEncryption = () => {
  const testPath = '/about';
  console.log('🧪 Testing encryption/decryption...');
  console.log('🧪 Original path:', testPath);
  
  const encrypted = encryptPath(testPath);
  console.log('🧪 Encrypted:', encrypted);
  
  const decrypted = decryptPath(encrypted);
  console.log('🧪 Decrypted:', decrypted);
  
  const fullEncryptedRoute = '/e/' + encrypted;
  console.log('🧪 Full encrypted route:', fullEncryptedRoute);
  
  const decryptedFromFull = getOriginalPath(fullEncryptedRoute);
  console.log('🧪 Decrypted from full route:', decryptedFromFull);
  
  console.log('🧪 Match?', testPath === decryptedFromFull);
  
  return { testPath, encrypted, decrypted, fullEncryptedRoute, decryptedFromFull };
};

// Auto-run test for debugging - run after all functions are defined
setTimeout(() => {
  console.log('🧪 Auto-running encryption test...');
  const result = testEncryption();
  console.log('🧪 Test result:', result);
  
  // Test the problematic URL from earlier logs
  const problematicUrl = '/e/U2FsdGVkX19ICBElsNAYs5_k5r0GYEUdoz9a6eJwa_s0TwmJkBxTKNhw6XnP6VhApCypBWuldxR4a237kVdSzfRPT6oNglP2dM8_I6WgJL45k3al2LirGgMDBMQOkzEC';
  console.log('🔍 Testing problematic URL...');
  console.log('🔍 Problematic URL:', problematicUrl);
  
  const decryptedProblematic = getOriginalPath(problematicUrl);
  console.log('🔍 Decrypted problematic URL:', decryptedProblematic);
}, 100);

export const getOriginalPath = (encryptedRoute) => {
  console.log('🔓 getOriginalPath input:', encryptedRoute);
  
  if (!encryptedRoute.startsWith('/e/')) {
    console.log('🔓 Not encrypted, returning as-is');
    return encryptedRoute;
  }
  
  const encrypted = encryptedRoute.substring(3);
  console.log('🔓 Extracted encrypted part:', encrypted);
  
  try {
    const decrypted = decryptPath(encrypted);
    console.log('🔓 Decrypted result:', decrypted);
    
    // Return the decrypted path directly (no route mapping needed)
    const result = decrypted.startsWith('/') ? decrypted : '/' + decrypted;
    console.log('🔓 Final result:', result);
    
    return result;
  } catch (error) {
    console.error('❌ Error in getOriginalPath:', error);
    return encryptedRoute;
  }
};
