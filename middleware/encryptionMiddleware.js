import { encrypt, decrypt, isEncryptionEnabled } from '../utils/encryption.js';

/**
 * Middleware to decrypt incoming requests
 * Decrypts the request body if encryption is enabled
 */
export const decryptRequest = (req, res, next) => {
  // Skip if encryption is not enabled
  if (!isEncryptionEnabled()) {
    return next();
  }

  // Skip for GET requests (no body) or if Content-Type is multipart/form-data (file uploads)
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    return next();
  }

  // Check if this is a multipart/form-data request (file upload)
  const contentType = req.headers['content-type'] || '';
  if (contentType.includes('multipart/form-data')) {
    // Skip encryption for file uploads
    return next();
  }

  // Skip decryption for specific endpoints that don't need it
  const skipDecryptionEndpoints = [
    '/organization-profile/mission-vision',
    '/bck/organization-profile/mission-vision',
    '/admin/auth/verify-recaptcha',
    '/recaptcha',
    '/captcha',
    '/verify-captcha',
    '/newsletter/subscribe',
    '/newsletter/unsubscribe'
  ];
  
  const shouldSkipDecryption = skipDecryptionEndpoints.some(endpoint => 
    req.path && req.path.includes(endpoint)
  );
  
  if (shouldSkipDecryption) {
    console.log('⏭️  Skipping decryption for:', req.path);
    console.log('📦 Request body:', JSON.stringify(req.body));
    return next();
  }

  try {
    // Check if request has encrypted payload (encryptedData and iv are required)
    if (req.body && req.body.encryptedData && req.body.iv) {
      console.log('🔓 Decrypting incoming request...');
      console.log('📦 Encrypted payload keys:', Object.keys(req.body));
      
      // Decrypt the payload
      const decryptedData = decrypt(req.body);
      
      // Replace request body with decrypted data
      req.body = decryptedData;
      
      console.log('✅ Request decrypted successfully');
      console.log('📦 Decrypted data keys:', typeof decryptedData === 'object' ? Object.keys(decryptedData) : 'not an object');
    } else if (req.body && Object.keys(req.body).length > 0) {
      // Body exists but is not encrypted - this might be okay for backwards compatibility
      // or you can enforce encryption by uncommenting the next line:
      // return res.status(400).json({ success: false, message: 'Request must be encrypted' });
      console.log('⚠️  Request body is not encrypted');
      console.log('📦 Request body keys:', Object.keys(req.body));
    } else {
      console.log('📦 Request body is empty or undefined');
    }
    
    next();
  } catch (error) {
    console.error('❌ Request decryption failed:', error.message);
    console.error('❌ Decryption error stack:', error.stack);
    console.error('❌ Request body that failed:', JSON.stringify(req.body));
    return res.status(400).json({
      success: false,
      message: 'Failed to decrypt request',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Middleware to encrypt outgoing responses
 * Encrypts the response data if encryption is enabled
 */
export const encryptResponse = (req, res, next) => {
  // Skip if encryption is not enabled
  if (!isEncryptionEnabled()) {
    return next();
  }

  // Store the original json method
  const originalJson = res.json.bind(res);

  // Override the json method to encrypt before sending
  res.json = function(data) {
    try {
      // Skip encryption for error responses (status codes >= 400) - keep them readable for debugging
      const statusCode = res.statusCode || 200;
      if (statusCode >= 400) {
        console.log(`⚠️  Skipping encryption for error response (${statusCode}):`, req.path);
        if (data && data.error) {
          console.error('❌ Error details:', data.error);
        }
        return originalJson(data);
      }

      // Check if this is already an error response or if we should skip encryption
      // Skip encryption for static file responses
      const contentType = res.getHeader('content-type');
      if (contentType && (contentType.includes('image') || contentType.includes('audio') || contentType.includes('video'))) {
        return originalJson(data);
      }

      // Skip encryption for root API endpoint (for readability in browser)
      const skipEncryptionEndpoints = [
        '/bck',
        '/health',
        '/api',
        '/status',
        '/stripe', // Skip encryption for all Stripe endpoints (for testing and Stripe compatibility)
      ];
      
      // Check both req.path (router context) and req.originalUrl (full path)
      const requestPath = req.originalUrl || req.path;
      const shouldSkipEncryption = skipEncryptionEndpoints.some(endpoint => 
        requestPath === endpoint || 
        requestPath === `${endpoint}/` ||
        requestPath.startsWith(endpoint) || // Also check if path starts with endpoint
        req.path === endpoint || 
        req.path === `${endpoint}/` ||
        req.path.startsWith(endpoint) || // Also check if path starts with endpoint
        (req.baseUrl && `${req.baseUrl}${req.path}` === endpoint) ||
        (req.baseUrl && `${req.baseUrl}${req.path}`.startsWith(endpoint))
      );
      
      if (shouldSkipEncryption) {
        console.log('⏭️  Skipping encryption for:', req.path);
        return originalJson(data);
      }

      console.log('🔒 Encrypting outgoing response...');
      
      // Encrypt the response data
      const encryptedPayload = encrypt(data);
      
      // Set header to indicate encrypted response
      res.setHeader('X-Content-Encrypted', 'true');
      
      console.log('✅ Response encrypted successfully');
      
      // Send encrypted response
      return originalJson(encryptedPayload);
    } catch (error) {
      console.error('❌ Response encryption failed:', error.message);
      console.error('❌ Encryption error stack:', error.stack);
      // If encryption fails, send error response (unencrypted so it's readable)
      return originalJson({
        success: false,
        message: 'Failed to encrypt response',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  };

  next();
};

/**
 * Combined encryption middleware (decrypt request + encrypt response)
 * Use this if you want both in one middleware
 */
export const encryptionMiddleware = [decryptRequest, encryptResponse];

export default {
  decryptRequest,
  encryptResponse,
  encryptionMiddleware
};

