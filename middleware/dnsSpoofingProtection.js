// DNS Spoofing Protection Middleware
// Blocks requests from suspicious domains that might be DNS spoofing attempts

export const dnsSpoofingProtection = (req, res, next) => {
  // Skip DNS spoofing protection for OPTIONS (preflight) requests
  // CORS preflight requests need to pass through to allow proper CORS handling
  if (req.method === 'OPTIONS') {
    return next();
  }
  
  // CRITICAL: Check both Host and X-Forwarded-Host headers (reverse proxy may modify Host)
  const host = req.headers.host || req.headers['x-forwarded-host'] || req.headers['x-host'] || '';
  const origin = req.headers.origin || '';
  
  // Allowed legitimate domains
  const allowedDomains = [
    'nationalmuseum.af',
    'www.nationalmuseum.af',
    'museum.khwanzay.school',
    'sms.ariadelta.af',
    'museum.ariadelta.af',
    // MMO NGO domains
    'mmo.org.af',
    'www.mmo.org.af',
    'backend.mmo.org.af',
    'admin.mmo.org.af',
    'mmo.arg.af',
    'www.mmo.arg.af',
    '31.97.70.79',
    '192.168.88.248', // Local network frontend
    'localhost',
    '127.0.0.1',
  ];
  
  // Add environment variable domains if set
  if (process.env.ALLOWED_DOMAINS) {
    const envDomains = process.env.ALLOWED_DOMAINS.split(',').map(d => d.trim());
    allowedDomains.push(...envDomains);
  }
  
  // Extract hostname from host header (remove port if present)
  const hostname = host.split(':')[0].toLowerCase().trim();
  
  // CRITICAL: If no host header, allow (might be internal request)
  if (!hostname || hostname === '') {
    return next();
  }
  
  // Check if origin is from allowed domain first (to avoid false positives)
  const originHostname = origin ? (origin.replace(/^https?:\/\//, '').split('/')[0].split(':')[0].toLowerCase().trim()) : '';
  const isOriginAllowed = originHostname && allowedDomains.some(domain => {
    if (originHostname === domain.toLowerCase() || originHostname.endsWith('.' + domain.toLowerCase())) {
      return true;
    }
    return false;
  });
  
  // Suspicious patterns that indicate DNS spoofing
  // CRITICAL: Check for these patterns FIRST before checking allowed domains
  const suspiciousPatterns = [
    /\.evil\./i,                        // anything.evil.com (HIGHEST PRIORITY)
    /\.attacker\./i,                    // anything.attacker.com
    /\.malicious\./i,                  // anything.malicious.com
    /\.hack\./i,                        // anything.hack.com
    /\.phishing\./i,                    // anything.phishing.com
    /\.spoof\./i,                       // anything.spoof.com
    /\.fake\./i,                        // anything.fake.com
    /nationalmuseum\.af\./i,           // nationalmuseum.af.evil.com (subdomain spoofing)
    /nationalmuseum\.af-/i,            // nationalmuseum-af.com
    /nationalmuseumaf/i,                // nationalmuseumaf.com (no dot)
    /national-museum/i,                 // national-museum.af
    /nationalmuseum\.(?!af$)/i,         // nationalmuseum.anything BUT NOT nationalmuseum.af
    /\.nationalmuseum/i,                // anything.nationalmuseum
    /museum\.af\./i,                    // museum.af.evil.com
    /museum-af/i,                       // museum-af.com
    /museumaf/i,                        // museumaf.com
    /localhost\./i,                     // localhost.evil.com
    /127\.0\.0\.1\./i,                 // 127.0.0.1.evil.com
  ];
  
  // CRITICAL: Check for suspicious patterns FIRST (before checking allowed list)
  // This ensures we block malicious domains even if they somehow match allowed patterns
  let isSuspicious = false;
  let suspiciousReason = '';
  
  // Only check origin for suspicious patterns if it's NOT from an allowed domain
  for (const pattern of suspiciousPatterns) {
    if (pattern.test(hostname)) {
      isSuspicious = true;
      suspiciousReason = `Matched suspicious pattern in hostname: ${pattern}`;
      break;
    }
    // Only check origin if it's not from an allowed domain
    if (!isOriginAllowed && origin && pattern.test(origin)) {
      isSuspicious = true;
      suspiciousReason = `Matched suspicious pattern in origin: ${pattern}`;
      break;
    }
  }
  
  // If suspicious pattern found, BLOCK IMMEDIATELY (don't check allowed list)
  if (isSuspicious) {
    console.warn(`⚠️  SECURITY: DNS spoofing attempt blocked - Host: ${hostname}, Origin: ${origin} (IP: ${req.ip || 'unknown'})`);
    console.warn(`   Reason: ${suspiciousReason}`);
    return res.status(403).json({
      success: false,
      message: 'Access denied - suspicious domain detected',
      error: 'Forbidden'
    });
  }
  
  // Check if hostname is in allowed list (only if not suspicious)
  const isAllowed = allowedDomains.some(domain => {
    // Exact match
    if (hostname === domain.toLowerCase()) {
      return true;
    }
    // Subdomain match (e.g., admin.nationalmuseum.af)
    if (hostname.endsWith('.' + domain.toLowerCase())) {
      const subdomain = hostname.replace('.' + domain.toLowerCase(), '');
      // Only allow direct subdomains (no nested subdomains)
      // Also ensure subdomain doesn't contain suspicious patterns
      if (subdomain && !subdomain.includes('.') && !/evil|attacker|malicious|hack|phishing|spoof|fake/i.test(subdomain)) {
        return true;
      }
    }
    return false;
  });
  
  // Block domains not in allowed list (strict whitelist)
  if (!isAllowed && hostname && hostname !== 'unknown') {
    // Allow localhost and IP addresses for development
    if (hostname === 'localhost' || hostname === '127.0.0.1' || /^\d+\.\d+\.\d+\.\d+$/.test(hostname)) {
      return next();
    }
    
    console.warn(`⚠️  SECURITY: Unauthorized domain blocked - Host: ${hostname} (IP: ${req.ip || 'unknown'})`);
    return res.status(403).json({
      success: false,
      message: 'Access denied - domain not authorized',
      error: 'Forbidden'
    });
  }
  
  next();
};
