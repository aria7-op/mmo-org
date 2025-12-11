/**
 * Script to show all available information from HTTP requests
 * This demonstrates what device information can be extracted
 */

import express from 'express';

const app = express();
app.use(express.json());

app.get('/test-headers', (req, res) => {
  const allInfo = {
    // ⚠️ NOT AVAILABLE in HTTP requests:
    unavailable: {
      macAddress: 'NOT AVAILABLE - MAC addresses are Layer 2 (data link layer) and do not traverse routers',
      deviceSerialNumber: 'NOT AVAILABLE - Never sent in HTTP requests',
      hardwareModel: 'NOT AVAILABLE - Cannot be directly obtained',
      cpuInfo: 'NOT AVAILABLE - Cannot be directly obtained',
      ramInfo: 'NOT AVAILABLE - Cannot be directly obtained',
    },
    
    // ✅ AVAILABLE in HTTP requests:
    available: {
      // Basic request info
      ip: req.ip || req.headers['x-forwarded-for'] || req.connection?.remoteAddress,
      method: req.method,
      url: req.url,
      protocol: req.protocol,
      
      // User-Agent (contains device/browser info)
      userAgent: req.headers['user-agent'] || 'Not provided',
      
      // Accept headers (browser capabilities)
      accept: req.headers['accept'] || 'Not provided',
      acceptLanguage: req.headers['accept-language'] || 'Not provided',
      acceptEncoding: req.headers['accept-encoding'] || 'Not provided',
      acceptCharset: req.headers['accept-charset'] || 'Not provided',
      
      // Connection info
      connection: req.headers['connection'] || 'Not provided',
      keepAlive: req.headers['keep-alive'] || 'Not provided',
      
      // Security headers (browser security features)
      upgradeInsecureRequests: req.headers['upgrade-insecure-requests'] || 'Not provided',
      secFetchSite: req.headers['sec-fetch-site'] || 'Not provided',
      secFetchMode: req.headers['sec-fetch-mode'] || 'Not provided',
      secFetchUser: req.headers['sec-fetch-user'] || 'Not provided',
      secFetchDest: req.headers['sec-fetch-dest'] || 'Not provided',
      
      // Privacy headers
      dnt: req.headers['dnt'] || 'Not provided', // Do Not Track
      
      // Device capabilities (if browser supports)
      viewportWidth: req.headers['viewport-width'] || 'Not provided',
      deviceMemory: req.headers['device-memory'] || 'Not provided', // RAM in GB
      downlink: req.headers['downlink'] || 'Not provided', // Network speed
      ect: req.headers['ect'] || 'Not provided', // Effective connection type
      rtt: req.headers['rtt'] || 'Not provided', // Round trip time
      
      // Screen info (if available)
      screenWidth: req.headers['screen-width'] || 'Not provided',
      screenHeight: req.headers['screen-height'] || 'Not provided',
      
      // Timezone
      timezone: req.headers['timezone'] || 'Not provided',
      
      // Referrer
      referer: req.headers['referer'] || 'Not provided',
      referrer: req.headers['referrer'] || 'Not provided',
      
      // Origin
      origin: req.headers['origin'] || 'Not provided',
      
      // Host
      host: req.headers['host'] || 'Not provided',
      
      // All headers (complete list)
      allHeaders: req.headers,
    },
    
    // 📱 What we can EXTRACT from User-Agent:
    extractedFromUserAgent: {
      browser: extractBrowser(req.headers['user-agent']),
      os: extractOS(req.headers['user-agent']),
      device: extractDevice(req.headers['user-agent']),
      fullUserAgent: req.headers['user-agent'] || 'Not provided',
    },
    
    // 🔍 Device Fingerprint (combination of all available data)
    deviceFingerprint: {
      hash: generateFingerprint(req),
      components: {
        userAgent: req.headers['user-agent'],
        accept: req.headers['accept'],
        acceptLanguage: req.headers['accept-language'],
        acceptEncoding: req.headers['accept-encoding'],
        ip: req.ip || req.headers['x-forwarded-for'],
      }
    }
  };
  
  res.json(allInfo);
});

function extractBrowser(userAgent) {
  if (!userAgent) return 'Unknown';
  
  if (userAgent.includes('Chrome') && !userAgent.includes('Edge')) return 'Chrome';
  if (userAgent.includes('Firefox')) return 'Firefox';
  if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) return 'Safari';
  if (userAgent.includes('Edge') || userAgent.includes('Edg')) return 'Edge';
  if (userAgent.includes('Opera')) return 'Opera';
  
  return 'Unknown';
}

function extractOS(userAgent) {
  if (!userAgent) return 'Unknown';
  
  if (userAgent.includes('Windows')) return 'Windows';
  if (userAgent.includes('Mac OS X') || userAgent.includes('macOS')) return 'macOS';
  if (userAgent.includes('Linux')) return 'Linux';
  if (userAgent.includes('Android')) return 'Android';
  if (userAgent.includes('iOS') || userAgent.includes('iPhone') || userAgent.includes('iPad')) return 'iOS';
  
  return 'Unknown';
}

function extractDevice(userAgent) {
  if (!userAgent) return 'Unknown';
  
  if (userAgent.includes('iPhone')) return 'iPhone';
  if (userAgent.includes('iPad')) return 'iPad';
  if (userAgent.includes('Android')) {
    // Try to extract Android device model
    const match = userAgent.match(/; ([^;)]+)\)/);
    if (match && !match[1].includes('wv')) {
      return `Android: ${match[1].trim()}`;
    }
    return 'Android Device';
  }
  if (userAgent.includes('Mobile')) return 'Mobile Device';
  if (userAgent.includes('Tablet')) return 'Tablet';
  
  return 'Desktop';
}

function generateFingerprint(req) {
  const crypto = require('crypto');
  const data = JSON.stringify({
    ua: req.headers['user-agent'],
    accept: req.headers['accept'],
    lang: req.headers['accept-language'],
    encoding: req.headers['accept-encoding'],
    ip: req.ip,
  });
  return crypto.createHash('sha256').update(data).digest('hex');
}

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`📡 Server running on port ${PORT}`);
  console.log(`🔗 Test endpoint: http://localhost:${PORT}/test-headers`);
  console.log(`\n📋 This shows what information is available from HTTP requests`);
});

