// Path Traversal Protection Middleware
// Blocks attempts to access files outside the intended directory

export const pathTraversalProtection = (req, res, next) => {
  // Skip path traversal protection for OPTIONS (preflight) requests
  if (req.method === 'OPTIONS') {
    return next();
  }
  
  const path = req.path || req.url;
  const query = req.query || {};
  
  // Dangerous patterns that indicate path traversal attempts
  const dangerousPatterns = [
    /\.\./,                    // .. (parent directory)
    /\.\.\\/,                  // ..\ (Windows parent directory)
    /\.\.\/\//,                // ..// (double slash variant)
    /\.\.%2[fF]/,              // URL encoded ../
    /\.\.%5[cC]/,              // URL encoded ..\
    /%2e%2e/,                  // Double URL encoded ..
    /%2E%2E/,                  // Double URL encoded .. (uppercase)
    /\.\.%2[fF]%2[fF]/,        // URL encoded ..//
    /etc\/passwd/i,            // Attempt to access /etc/passwd
    /etc\/shadow/i,            // Attempt to access /etc/shadow
    /windows[\/\\]system32/i,   // Attempt to access Windows system files
    /proc\/self/i,             // Attempt to access /proc/self
    /boot\.ini/i,              // Windows boot file
    /\.htaccess/i,             // Apache config file
    /\.env/i,                   // Environment file
    /\.git/i,                   // Git directory
  ];
  
  // CRITICAL: Check for path traversal in the raw URL BEFORE Express normalizes it
  // Express normalizes paths, so ../../../etc/passwd becomes /etc/passwd
  // We need to check the original URL string before normalization
  const rawUrl = req.originalUrl || req.url || '';
  let decodedUrl = '';
  try {
    decodedUrl = decodeURIComponent(rawUrl);
  } catch (e) {
    decodedUrl = rawUrl; // If decoding fails, use raw URL
  }
  
  // Also check the raw query string
  const rawQuery = req.originalUrl ? req.originalUrl.split('?')[1] : '';
  
  // Check raw URL for dangerous patterns (before Express normalization)
  for (const pattern of dangerousPatterns) {
    if (pattern.test(rawUrl) || pattern.test(decodedUrl) || (rawQuery && pattern.test(rawQuery))) {
      console.warn(`⚠️  SECURITY: Path traversal attempt blocked in URL: ${rawUrl} (IP: ${req.ip || 'unknown'})`);
      return res.status(403).json({
        success: false,
        message: 'Invalid path - path traversal attempt detected',
        error: 'Forbidden'
      });
    }
  }
  
  // CRITICAL: Explicit check for .. sequences in raw URL (catches ../../../etc/passwd)
  // This must be checked BEFORE Express normalizes the path
  if (rawUrl.includes('../') || rawUrl.includes('..\\') || decodedUrl.includes('../') || decodedUrl.includes('..\\')) {
    console.warn(`⚠️  SECURITY: Path traversal attempt blocked (.. sequence detected): ${rawUrl} (IP: ${req.ip || 'unknown'})`);
    return res.status(403).json({
      success: false,
      message: 'Invalid path - path traversal attempt detected',
      error: 'Forbidden'
    });
  }
  
  // Also check if the normalized path contains dangerous file names
  const normalizedPath = path.toLowerCase();
  if (normalizedPath.includes('/etc/passwd') || 
      normalizedPath.includes('/etc/shadow') ||
      normalizedPath.includes('windows/system32') ||
      normalizedPath.includes('boot.ini')) {
    console.warn(`⚠️  SECURITY: Path traversal attempt blocked (normalized path): ${normalizedPath} (IP: ${req.ip || 'unknown'})`);
    return res.status(403).json({
      success: false,
      message: 'Invalid path - path traversal attempt detected',
      error: 'Forbidden'
    });
  }
  
  // Check the path itself
  for (const pattern of dangerousPatterns) {
    if (pattern.test(path)) {
      console.warn(`⚠️  SECURITY: Path traversal attempt blocked: ${path} (IP: ${req.ip || 'unknown'})`);
      return res.status(403).json({
        success: false,
        message: 'Invalid path - path traversal attempt detected',
        error: 'Forbidden'
      });
    }
  }
  
  // Check query parameters for path traversal attempts
  const queryString = JSON.stringify(query);
  for (const pattern of dangerousPatterns) {
    if (pattern.test(queryString)) {
      console.warn(`⚠️  SECURITY: Path traversal attempt in query blocked: ${queryString.substring(0, 100)} (IP: ${req.ip || 'unknown'})`);
      return res.status(403).json({
        success: false,
        message: 'Invalid query parameter - path traversal attempt detected',
        error: 'Forbidden'
      });
    }
  }
  
  // Check request body if it exists (for POST/PUT requests)
  if (req.body && typeof req.body === 'object') {
    const bodyString = JSON.stringify(req.body);
    for (const pattern of dangerousPatterns) {
      if (pattern.test(bodyString)) {
        console.warn(`⚠️  SECURITY: Path traversal attempt in body blocked: ${bodyString.substring(0, 100)} (IP: ${req.ip || 'unknown'})`);
        return res.status(403).json({
          success: false,
          message: 'Invalid request body - path traversal attempt detected',
          error: 'Forbidden'
        });
      }
    }
  }
  
  next();
};
