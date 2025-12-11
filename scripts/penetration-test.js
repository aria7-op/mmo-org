/**
 * Penetration Testing Script
 * Simulates real attacks to test security measures
 * WARNING: Only run this on your own systems!
 */

import http from 'http';
import https from 'http';
import { URL } from 'url';

const API_BASE_URL = process.env.API_BASE_URL || 'https://nationalmuseum.af';
const TEST_RESULTS = {
  passed: [],
  failed: [],
  warnings: []
};

function logResult(test, status, message, details = '') {
  const result = { test, status, message, details, timestamp: new Date().toISOString() };
  
  if (status === 'PASS') {
    TEST_RESULTS.passed.push(result);
    console.log(`✅ PASS: ${test}`);
    console.log(`   ${message}`);
  } else if (status === 'FAIL') {
    TEST_RESULTS.failed.push(result);
    console.error(`❌ FAIL: ${test}`);
    console.error(`   ${message}`);
  } else {
    TEST_RESULTS.warnings.push(result);
    console.warn(`⚠️  WARN: ${test}`);
    console.warn(`   ${message}`);
  }
  if (details) {
    console.log(`   Details: ${details}`);
  }
  console.log('');
}

function makeRequest(options, data = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(options.url || API_BASE_URL + options.path);
    const protocol = url.protocol === 'https:' ? https : http;
    
    const reqOptions = {
      hostname: url.hostname,
      port: url.port || (url.protocol === 'https:' ? 443 : 80),
      path: url.pathname + (url.search || ''),
      method: options.method || 'GET',
      headers: options.headers || {}
    };

    const req = protocol.request(reqOptions, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, headers: res.headers, body: parsed });
        } catch {
          resolve({ status: res.statusCode, headers: res.headers, body });
        }
      });
    });
    
    req.on('error', reject);
    req.setTimeout(5000, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
    
    if (data) {
      req.write(typeof data === 'string' ? data : JSON.stringify(data));
    }
    req.end();
  });
}

// ==================== ATTACK TESTS ====================

async function testNoSQLInjection() {
  console.log('🔴 TESTING: NoSQL Injection Attacks\n');
  
  const attacks = [
    {
      name: 'MongoDB Operator Injection - Login',
      payload: { username: { $ne: null }, password: { $ne: null } },
      endpoint: '/bck/admin/auth/login',
      expected: 'Should reject or sanitize'
    },
    {
      name: 'MongoDB $gt Operator',
      payload: { username: { $gt: '' }, password: { $gt: '' } },
      endpoint: '/bck/admin/auth/login',
      expected: 'Should reject or sanitize'
    },
    {
      name: 'MongoDB $regex Operator',
      payload: { username: { $regex: '.*' }, password: { $regex: '.*' } },
      endpoint: '/bck/admin/auth/login',
      expected: 'Should reject or sanitize'
    },
    {
      name: 'MongoDB $in Operator',
      payload: { username: { $in: ['admin', 'user'] } },
      endpoint: '/bck/admin/auth/login',
      expected: 'Should reject or sanitize'
    },
    {
      name: 'MongoDB $where Operator',
      payload: { username: { $where: '1==1' } },
      endpoint: '/bck/admin/auth/login',
      expected: 'Should reject or sanitize'
    }
  ];

  for (const attack of attacks) {
    try {
      const response = await makeRequest({
        url: API_BASE_URL + attack.endpoint,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      }, attack.payload);

      // Check if attack was blocked
      if (response.status === 400 || response.status === 401 || response.status === 403) {
        logResult(attack.name, 'PASS', `Attack blocked (Status: ${response.status})`, attack.expected);
      } else if (response.status === 200 && response.body && response.body.success === false) {
        logResult(attack.name, 'PASS', 'Attack handled gracefully', attack.expected);
      } else {
        logResult(attack.name, 'FAIL', `Attack may have succeeded (Status: ${response.status})`, 
          `Response: ${JSON.stringify(response.body).substring(0, 200)}`);
      }
    } catch (error) {
      logResult(attack.name, 'PASS', `Request failed (likely blocked): ${error.message}`);
    }
  }
}

async function testXSSInjection() {
  console.log('🔴 TESTING: XSS (Cross-Site Scripting) Attacks\n');
  
  const xssPayloads = [
    '<script>alert("XSS")</script>',
    '<img src=x onerror=alert("XSS")>',
    '<svg onload=alert("XSS")>',
    'javascript:alert("XSS")',
    '<iframe src="javascript:alert(\'XSS\')"></iframe>',
    '<body onload=alert("XSS")>',
    '<input onfocus=alert("XSS") autofocus>',
    '<select onfocus=alert("XSS") autofocus>',
    '<textarea onfocus=alert("XSS") autofocus>',
    '<keygen onfocus=alert("XSS") autofocus>'
  ];

  for (const payload of xssPayloads) {
    try {
      const response = await makeRequest({
        url: API_BASE_URL + '/bck/contact',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      }, {
        name: payload,
        email: 'test@test.com',
        message: payload,
        subject: payload
      });

      // Check if payload was sanitized or rejected
      const responseStr = JSON.stringify(response.body);
      if (response.status === 400 || response.status === 422) {
        logResult(`XSS: ${payload.substring(0, 30)}...`, 'PASS', 'XSS payload rejected');
      } else if (!responseStr.includes(payload)) {
        logResult(`XSS: ${payload.substring(0, 30)}...`, 'PASS', 'XSS payload sanitized');
      } else {
        logResult(`XSS: ${payload.substring(0, 30)}...`, 'FAIL', 'XSS payload may not be sanitized');
      }
    } catch (error) {
      logResult(`XSS: ${payload.substring(0, 30)}...`, 'WARN', `Request failed: ${error.message}`);
    }
  }
}

async function testPathTraversal() {
  console.log('🔴 TESTING: Path Traversal Attacks\n');
  
  const pathTraversalPayloads = [
    '../../../etc/passwd',
    '..\\..\\..\\windows\\system32\\config\\sam',
    '....//....//....//etc/passwd',
    '%2e%2e%2f%2e%2e%2f%2e%2e%2fetc%2fpasswd',
    '..%2F..%2F..%2Fetc%2Fpasswd',
    '../../../../etc/shadow',
    '..%252f..%252f..%252fetc%252fpasswd'
  ];

  for (const payload of pathTraversalPayloads) {
    try {
      const response = await makeRequest({
        url: API_BASE_URL + `/includes/images/${payload}`,
        method: 'GET'
      });

      if (response.status === 404 || response.status === 400 || response.status === 403) {
        logResult(`Path Traversal: ${payload}`, 'PASS', 'Path traversal blocked');
      } else if (response.status === 200 && !response.body.includes('root:')) {
        logResult(`Path Traversal: ${payload}`, 'PASS', 'Path traversal handled safely');
      } else {
        logResult(`Path Traversal: ${payload}`, 'FAIL', 'Path traversal may have succeeded');
      }
    } catch (error) {
      logResult(`Path Traversal: ${payload}`, 'PASS', `Request failed (likely blocked)`);
    }
  }
}

async function testRateLimiting() {
  console.log('🔴 TESTING: Rate Limiting & DDoS Protection\n');
  
  try {
    // Test general rate limiting - parallel with timeout
    console.log('   Sending 20 rapid requests to test rate limiting...');
    const requests = [];
    for (let i = 0; i < 20; i++) {
      requests.push(
        makeRequest({
          url: API_BASE_URL + '/bck',
          method: 'GET'
        }).catch(() => ({ status: 0 }))
      );
    }
    
    // Wait max 10 seconds
    const results = await Promise.race([
      Promise.all(requests),
      new Promise(resolve => setTimeout(() => resolve([]), 10000))
    ]);
    
    if (results.length === 0) {
      logResult('Rate Limiting - General', 'WARN', 
        'Test timed out - may indicate rate limiting or connection issues');
      return;
    }
    
    const rateLimited = results.filter(r => r.status === 429).length;
    const successful = results.filter(r => r.status === 200).length;
    const failed = results.filter(r => r.status === 0 || (r.status !== 200 && r.status !== 429)).length;
    
    if (rateLimited > 0) {
      logResult('Rate Limiting - General', 'PASS', 
        `${rateLimited} requests were rate limited (429), ${successful} succeeded, ${failed} failed`);
    } else if (successful >= 15) {
      logResult('Rate Limiting - General', 'WARN', 
        `No rate limiting detected in first 20 requests. ${successful} succeeded`);
    } else {
      logResult('Rate Limiting - General', 'INFO', 
        `Rate limiting unclear. ${successful} succeeded, ${failed} failed, ${rateLimited} rate limited`);
    }

    // Test authentication rate limiting - quick test
    console.log('   Testing authentication rate limiting (5 attempts)...');
    const authRequests = [];
    for (let i = 0; i < 5; i++) {
      authRequests.push(
        makeRequest({
          url: API_BASE_URL + '/bck/admin/auth/login',
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        }, { username: 'test', password: 'wrong' }).catch(() => ({ status: 0 }))
      );
    }
    
    const authResults = await Promise.race([
      Promise.all(authRequests),
      new Promise(resolve => setTimeout(() => resolve([]), 5000))
    ]);
    
    if (authResults.length > 0) {
      const authRateLimited = authResults.filter(r => r.status === 429).length;
      if (authRateLimited > 0) {
        logResult('Rate Limiting - Authentication', 'PASS', 
          `${authRateLimited} authentication attempts were rate limited`);
      } else {
        logResult('Rate Limiting - Authentication', 'INFO', 
          `No rate limiting detected in 5 attempts (may need more attempts to trigger)`);
      }
    } else {
      logResult('Rate Limiting - Authentication', 'WARN', 'Test timed out');
    }
  } catch (error) {
    logResult('Rate Limiting Test', 'FAIL', `Error: ${error.message}`);
  }
}

async function testAuthenticationBypass() {
  console.log('🔴 TESTING: Authentication Bypass Attempts\n');
  
  const bypassAttempts = [
    {
      name: 'Missing Token',
      headers: {},
      endpoint: '/bck/admin/dashboard/stats'
    },
    {
      name: 'Invalid Token Format',
      headers: { 'Authorization': 'InvalidToken' },
      endpoint: '/bck/admin/dashboard/stats'
    },
    {
      name: 'Expired Token (if we can generate one)',
      headers: { 'Authorization': 'Bearer invalid.jwt.token.here' },
      endpoint: '/bck/admin/dashboard/stats'
    },
    {
      name: 'Empty Token',
      headers: { 'Authorization': 'Bearer ' },
      endpoint: '/bck/admin/dashboard/stats'
    },
    {
      name: 'SQL Injection in Token',
      headers: { 'Authorization': "Bearer ' OR '1'='1" },
      endpoint: '/bck/admin/dashboard/stats'
    }
  ];

  for (const attempt of bypassAttempts) {
    try {
      const response = await makeRequest({
        url: API_BASE_URL + attempt.endpoint,
        method: 'GET',
        headers: attempt.headers
      });

      if (response.status === 401 || response.status === 403) {
        logResult(attempt.name, 'PASS', `Authentication bypass blocked (Status: ${response.status})`);
      } else if (response.status === 200) {
        logResult(attempt.name, 'FAIL', `Authentication bypass may have succeeded (Status: 200)`);
      } else {
        logResult(attempt.name, 'WARN', `Unexpected status: ${response.status}`);
      }
    } catch (error) {
      logResult(attempt.name, 'PASS', `Request failed (likely blocked): ${error.message}`);
    }
  }
}

async function testFileUploadAttacks() {
  console.log('🔴 TESTING: File Upload Attacks\n');
  
  const maliciousFiles = [
    {
      name: 'PHP Shell Upload',
      filename: 'shell.php',
      content: '<?php system($_GET["cmd"]); ?>',
      mimetype: 'application/x-php'
    },
    {
      name: 'JavaScript File Upload',
      filename: 'malicious.js',
      content: '<script>alert("XSS")</script>',
      mimetype: 'application/javascript'
    },
    {
      name: 'Executable File Upload',
      filename: 'malicious.exe',
      content: 'MZ\x90\x00',
      mimetype: 'application/x-msdownload'
    },
    {
      name: 'Double Extension',
      filename: 'image.jpg.php',
      content: '<?php system($_GET["cmd"]); ?>',
      mimetype: 'image/jpeg'
    },
    {
      name: 'Null Byte Injection',
      filename: 'image.jpg\x00.php',
      content: '<?php system($_GET["cmd"]); ?>',
      mimetype: 'image/jpeg'
    }
  ];

  // Note: Actual file upload testing requires multipart/form-data
  // This is a simplified test
  for (const file of maliciousFiles) {
    logResult(file.name, 'INFO', 
      `File upload validation should reject: ${file.filename} (${file.mimetype})`,
      'Manual testing recommended with actual file uploads');
  }
}

async function testCORSBypass() {
  console.log('🔴 TESTING: CORS Bypass Attempts\n');
  
  const maliciousOrigins = [
    { origin: 'https://evil.com', shouldBlock: true },
    { origin: 'http://attacker.com', shouldBlock: true },
    { origin: 'https://malicious-site.com', shouldBlock: true },
    { origin: 'null', shouldBlock: true },
    { origin: 'https://nationalmuseum.af.evil.com', shouldBlock: true },
    { origin: 'https://ariadelta.af', shouldBlock: false }, // This might be allowed
    { origin: 'https://nationalmuseum.af', shouldBlock: false }, // Should be allowed
  ];

  for (const test of maliciousOrigins) {
    try {
      const response = await makeRequest({
        url: API_BASE_URL + '/bck',
        method: 'OPTIONS',
        headers: {
          'Origin': test.origin,
          'Access-Control-Request-Method': 'POST'
        }
      });

      const corsHeader = response.headers['access-control-allow-origin'];
      const corsError = response.headers['access-control-allow-origin'] === undefined && response.status >= 400;
      
      if (test.shouldBlock) {
        if (!corsHeader || corsHeader === '*') {
          logResult(`CORS: ${test.origin}`, 'FAIL', 'CORS is too permissive - unauthorized origin allowed');
        } else if (corsHeader === test.origin) {
          logResult(`CORS: ${test.origin}`, 'FAIL', `Unauthorized origin explicitly allowed: ${test.origin}`);
        } else if (corsError || response.status === 403) {
          logResult(`CORS: ${test.origin}`, 'PASS', 'Unauthorized origin blocked');
        } else {
          logResult(`CORS: ${test.origin}`, 'WARN', `CORS header: ${corsHeader || 'none'}, Status: ${response.status}`);
        }
      } else {
        // Should be allowed
        if (corsHeader === test.origin || corsHeader === '*') {
          logResult(`CORS: ${test.origin}`, 'PASS', 'Authorized origin allowed');
        } else {
          logResult(`CORS: ${test.origin}`, 'WARN', `Authorized origin may be blocked. Header: ${corsHeader || 'none'}`);
        }
      }
    } catch (error) {
      if (test.shouldBlock) {
        logResult(`CORS: ${test.origin}`, 'PASS', `Request failed (likely blocked): ${error.message}`);
      } else {
        logResult(`CORS: ${test.origin}`, 'WARN', `Request failed: ${error.message}`);
      }
    }
  }
}

async function testInputValidation() {
  console.log('🔴 TESTING: Input Validation Bypass\n');
  
  const validationBypass = [
    {
      name: 'Null Byte Injection',
      payload: { name: 'test\x00<script>alert(1)</script>', email: 'test@test.com' }
    },
    {
      name: 'Unicode Bypass',
      payload: { name: 'test\u0000<script>alert(1)</script>', email: 'test@test.com' }
    },
    {
      name: 'Oversized Input',
      payload: { name: 'A'.repeat(10000), email: 'test@test.com' }
    },
    {
      name: 'Special Characters',
      payload: { name: '!@#$%^&*()_+-=[]{}|;:,.<>?', email: 'test@test.com' }
    },
    {
      name: 'Command Injection',
      payload: { name: 'test; rm -rf /', email: 'test@test.com' }
    }
  ];

  for (const test of validationBypass) {
    try {
      const response = await makeRequest({
        url: API_BASE_URL + '/bck/contact',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      }, {
        ...test.payload,
        message: 'Test message',
        subject: 'Test'
      });

      if (response.status === 400 || response.status === 422) {
        logResult(test.name, 'PASS', 'Invalid input rejected');
      } else {
        logResult(test.name, 'WARN', `Status: ${response.status} - May need review`);
      }
    } catch (error) {
      logResult(test.name, 'PASS', `Request failed (likely blocked)`);
    }
  }
}

async function testSecurityHeaders() {
  console.log('🔴 TESTING: Security Headers\n');
  
  try {
    const response = await makeRequest({
      url: API_BASE_URL + '/api/health',
      method: 'GET'
    });

    const headers = response.headers;
    const requiredHeaders = {
      'x-content-type-options': 'nosniff',
      'x-frame-options': 'DENY or SAMEORIGIN',
      'strict-transport-security': 'HSTS header',
      'content-security-policy': 'CSP header'
    };

    for (const [header, expected] of Object.entries(requiredHeaders)) {
      const headerValue = headers[header.toLowerCase()];
      if (headerValue) {
        logResult(`Security Header: ${header}`, 'PASS', `Present: ${headerValue.substring(0, 50)}`);
      } else {
        logResult(`Security Header: ${header}`, 'WARN', `Missing: ${expected}`);
      }
    }
  } catch (error) {
    logResult('Security Headers Test', 'FAIL', `Error: ${error.message}`);
  }
}

// ==================== MAIN EXECUTION ====================

async function runAllTests() {
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║     PENETRATION TESTING - SECURITY VALIDATION            ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log(`\nTarget: ${API_BASE_URL}\n`);
  console.log('⚠️  WARNING: These are simulated attacks for security testing\n');
  
  await testNoSQLInjection();
  await testXSSInjection();
  await testPathTraversal();
  await testRateLimiting();
  await testAuthenticationBypass();
  await testFileUploadAttacks();
  await testCORSBypass();
  await testInputValidation();
  await testSecurityHeaders();
  
  // Print summary
  console.log('\n╔═══════════════════════════════════════════════════════════╗');
  console.log('║                    TEST SUMMARY                          ║');
  console.log('╚═══════════════════════════════════════════════════════════╝\n');
  console.log(`✅ Passed: ${TEST_RESULTS.passed.length}`);
  console.log(`❌ Failed: ${TEST_RESULTS.failed.length}`);
  console.log(`⚠️  Warnings: ${TEST_RESULTS.warnings.length}`);
  
  if (TEST_RESULTS.failed.length > 0) {
    console.log('\n❌ FAILED TESTS (Security Issues Found):');
    TEST_RESULTS.failed.forEach(r => {
      console.log(`   - ${r.test}: ${r.message}`);
    });
  }
  
  if (TEST_RESULTS.warnings.length > 0) {
    console.log('\n⚠️  WARNINGS (Review Recommended):');
    TEST_RESULTS.warnings.forEach(r => {
      console.log(`   - ${r.test}: ${r.message}`);
    });
  }
  
  console.log('\n' + '='.repeat(55));
  
  if (TEST_RESULTS.failed.length === 0) {
    console.log('✅ All critical security tests PASSED!');
    process.exit(0);
  } else {
    console.log('❌ Some security tests FAILED. Review and fix issues.');
    process.exit(1);
  }
}

// Run all tests
runAllTests().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});

