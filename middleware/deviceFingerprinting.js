// Device Fingerprinting and Validation Middleware
// Requires frontend to send device information collected via browser APIs
// Blocks requests without proper device fingerprinting

import { registerDeviceRequest, shouldBlockDevice } from '../services/deviceSecurityService.js';

/**
 * Validate device information sent from frontend
 * Frontend must collect and send: deviceId, deviceModel, browserFingerprint, hardwareSerial
 */
export const deviceFingerprinting = async (req, res, next) => {
  try {
    // Skip device fingerprinting if disabled via environment variable
    if (process.env.DISABLE_DEVICE_FINGERPRINTING === 'true' || process.env.NODE_ENV === 'development') {
      // In development, still try to collect device info if available, but don't block
      const deviceId = req.headers['x-device-id'] || 'dev-device-id';
      const deviceModel = req.headers['x-device-model'] || 'dev-device-model';
      const hardwareSerial = req.headers['x-hardware-serial'] || 'dev-hardware-serial';
      const browserFingerprint = req.headers['x-browser-fingerprint'] || 'dev-browser-fingerprint';
      
      req.deviceFingerprint = {
        deviceId,
        hardwareSerial,
        browserFingerprint,
        deviceModel,
        userAgent: req.headers['user-agent'] || '',
      };
      return next();
    }

    // Skip device fingerprinting for OPTIONS (preflight) requests
    if (req.method === 'OPTIONS') {
      return next();
    }
    
    // Skip device fingerprinting for static file requests (images, audio, etc.)
    // These are loaded directly by the browser via <img> tags, not through axios
    const path = req.path || req.url;
    const isStaticFile = path.startsWith('/includes/images/') || 
                         path.startsWith('/includes/audios/') ||
                         path.startsWith('/api/image-proxy/') ||
                         /\.(jpg|jpeg|png|gif|webp|svg|ico|bmp|tiff|tif|avif|apng|cur|jfif|pjp|pjpeg)$/i.test(path) ||
                         /\.(mp3|wav|ogg|aac|flac|m4a|opus|webm|3gp|avi|mkv|mov|mp4|mpg|mpeg)$/i.test(path) ||
                         /\.(css|js|woff|woff2|ttf|otf|eot)$/i.test(path);
    
    if (isStaticFile) {
      return next();
    }
    
    const deviceId = req.headers['x-device-id'] || req.body?.deviceId || req.query?.deviceId;
    const deviceModel = req.headers['x-device-model'] || req.body?.deviceModel || req.query?.deviceModel;
    const deviceSerial = req.headers['x-device-serial'] || req.body?.deviceSerial || req.query?.deviceSerial;
    const hardwareSerial = req.headers['x-hardware-serial'] || req.body?.hardwareSerial || req.query?.hardwareSerial;
    const browserFingerprint = req.headers['x-browser-fingerprint'] || req.body?.browserFingerprint || req.query?.browserFingerprint;

    const missingFields = [];
    if (!deviceId) missingFields.push('deviceId');
    if (!browserFingerprint) missingFields.push('browserFingerprint');
    // Accept hardwareSerial if it exists and is a valid hash (not 'unknown' or empty)
    // Mobile devices may have limited hardware info, but we still generate a hash from available data
    if (!hardwareSerial || hardwareSerial === 'unknown' || hardwareSerial.length < 10) {
      missingFields.push('hardwareSerial');
    }
    if (!deviceModel || deviceModel.toLowerCase().includes('unknown')) missingFields.push('deviceModel');

    const ip = req.ip ||
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.headers['x-real-ip'] ||
      req.connection?.remoteAddress ||
      'unknown';

    if (missingFields.length > 0) {
      console.warn(`⚠️  SECURITY: Request BLOCKED - Missing required device identifiers (${missingFields.join(', ')}) from IP ${ip}`);
      // Set CORS headers for 403 responses
      const origin = req.headers.origin;
      if (origin) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Allow-Credentials', 'true');
      }
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Device-Id, X-Device-Model, X-Browser-Fingerprint, X-Hardware-Serial');
      return res.status(403).json({
        success: false,
        message: 'Access denied - device identification headers are required',
        error: 'Device validation failed',
        missing: missingFields,
        instructions: 'Please refresh the page so the security module can collect your device fingerprint.',
      });
    }

    const userAgent = req.headers['user-agent'] || '';

    const deviceRecord = await registerDeviceRequest({
      deviceId,
      hardwareSerial,
      browserFingerprint,
      deviceModel,
      deviceSerial,
      ip,
      userAgent,
    });

    const blockInfo = await shouldBlockDevice(deviceRecord);
    if (blockInfo.blocked) {
      // Set CORS headers for 403 responses
      const origin = req.headers.origin;
      if (origin) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Allow-Credentials', 'true');
      }
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Device-Id, X-Device-Model, X-Browser-Fingerprint, X-Hardware-Serial');
      return res.status(403).json({
        success: false,
        message: 'Access denied - device blocked due to suspicious activity',
        error: 'Device blocked',
        reason: blockInfo.reason,
        blockedUntil: blockInfo.until,
      });
    }

    req.deviceFingerprint = {
      deviceId,
      hardwareSerial,
      browserFingerprint,
      deviceModel,
      userAgent,
    };
    req.deviceRecord = deviceRecord;

    next();
  } catch (error) {
    console.error('❌ Device fingerprinting error:', error);
    // Set CORS headers for error responses
    const origin = req.headers.origin;
    if (origin) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Device-Id, X-Device-Model, X-Browser-Fingerprint, X-Hardware-Serial');
    return res.status(500).json({
      success: false,
      message: 'Device validation error',
      error: 'Internal server error',
    });
  }
};
