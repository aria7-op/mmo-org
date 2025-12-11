/**
 * Security Testing Script
 * Tests various security measures implemented in the application
 */

import http from 'http';
import https from 'https';

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:2024';
const TEST_RESULTS = {
  passed: [],
  failed: [],
  warnings: []
};

function logResult(test, status, message) {
  const result = { test, status, message, timestamp: new Date().toISOString() };
  
  if (status === 'PASS') {
    TEST_RESULTS.passed.push(result);
    console.log(`✅ PASS: ${test} - ${message}`);
  } else if (status === 'FAIL') {
    TEST_RESULTS.failed.push(result);
    console.error(`❌ FAIL: ${test} - ${message}`);
  } else {
    TEST_RESULTS.warnings.push(result);
    console.warn(`⚠️  WARN: ${test} - ${message}`);
  }
}

function makeRequest(options, data = null) {
  return new Promise((resolve, reject) => {
    const protocol = options.protocol === 'https:' ? https : http;
    const req = protocol.request(options, (res) => {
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
    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function testRateLimiting() {
  console.log('\n📊 Testing Rate Limiting...');
  
  try {
    // Test general rate limiting
    const requests = [];
    for (let i = 0; i < 105; i++) {
      requests.push(
        makeRequest({
          hostname: new URL(API_BASE_URL).hostname,
          port: new URL(API_BASE_URL).port || (new URL(API_BASE_URL).protocol === 'https:' ? 443 : 80),
          path: '/api/health',
          method: 'GET'
        })
      );
    }
    
    const results = await Promise.all(requests);
    const rateLimited = results.filter(r => r.status === 429).length;
    
    if (rateLimited > 0) {
      logResult('Rate Limiting', 'PASS', `Rate limiting is working (${rateLimited} requests were rate limited)`);
    } else {
      logResult('Rate Limiting', 'WARN', 'Rate limiting may not be working - no 429 responses received');
    }
  } catch (error) {
    logResult('Rate Limiting', 'FAIL', `Error testing rate limiting: ${error.message}`);
  }
}

async function testSecurityHeaders() {
  console.log('\n🔒 Testing Security Headers...');
  
  try {
    const response = await makeRequest({
      hostname: new URL(API_BASE_URL).hostname,
      port: new URL(API_BASE_URL).port || (new URL(API_BASE_URL).protocol === 'https:' ? 443 : 80),
      path: '/api/health',
      method: 'GET'
    });
    
    const headers = response.headers;
    const requiredHeaders = [
      'x-content-type-options',
      'x-frame-options',
      'x-xss-protection'
    ];
    
    const missingHeaders = requiredHeaders.filter(h => !headers[h.toLowerCase()]);
    
    if (missingHeaders.length === 0) {
      logResult('Security Headers', 'PASS', 'All required security headers are present');
    } else {
      logResult('Security Headers', 'WARN', `Missing headers: ${missingHeaders.join(', ')}`);
    }
    
    // Check for CSP
    if (headers['content-security-policy']) {
      logResult('CSP Header', 'PASS', 'Content Security Policy header is present');
    } else {
      logResult('CSP Header', 'WARN', 'Content Security Policy header is missing');
    }
  } catch (error) {
    logResult('Security Headers', 'FAIL', `Error testing headers: ${error.message}`);
  }
}

async function testNoSQLInjection() {
  console.log('\n🛡️  Testing NoSQL Injection Protection...');
  
  try {
    // Test MongoDB operator injection
    const maliciousPayload = {
      username: { $ne: null },
      password: { $ne: null }
    };
    
    const response = await makeRequest({
      hostname: new URL(API_BASE_URL).hostname,
      port: new URL(API_BASE_URL).port || (new URL(API_BASE_URL).protocol === 'https:' ? 443 : 80),
      path: '/bck/admin/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    }, maliciousPayload);
    
    // Should reject or sanitize the payload
    if (response.status === 400 || response.status === 401) {
      logResult('NoSQL Injection Protection', 'PASS', 'MongoDB operator injection was blocked');
    } else {
      logResult('NoSQL Injection Protection', 'WARN', 'MongoDB operator injection may not be blocked');
    }
  } catch (error) {
    logResult('NoSQL Injection Protection', 'FAIL', `Error testing NoSQL injection: ${error.message}`);
  }
}

async function testCORS() {
  console.log('\n🌐 Testing CORS Configuration...');
  
  try {
    const response = await makeRequest({
      hostname: new URL(API_BASE_URL).hostname,
      port: new URL(API_BASE_URL).port || (new URL(API_BASE_URL).protocol === 'https:' ? 443 : 80),
      path: '/api/health',
      method: 'OPTIONS',
      headers: {
        'Origin': 'https://malicious-site.com',
        'Access-Control-Request-Method': 'POST'
      }
    });
    
    const corsHeader = response.headers['access-control-allow-origin'];
    
    if (!corsHeader || corsHeader === '*') {
      logResult('CORS Configuration', 'WARN', 'CORS may be too permissive');
    } else if (corsHeader === 'https://malicious-site.com') {
      logResult('CORS Configuration', 'FAIL', 'CORS allowed unauthorized origin');
    } else {
      logResult('CORS Configuration', 'PASS', 'CORS is properly configured');
    }
  } catch (error) {
    logResult('CORS Configuration', 'FAIL', `Error testing CORS: ${error.message}`);
  }
}

async function testInputValidation() {
  console.log('\n✅ Testing Input Validation...');
  
  try {
    // Test XSS payload
    const xssPayload = {
      name: '<script>alert("XSS")</script>',
      email: 'test@test.com',
      message: 'Test message'
    };
    
    const response = await makeRequest({
      hostname: new URL(API_BASE_URL).hostname,
      port: new URL(API_BASE_URL).port || (new URL(API_BASE_URL).protocol === 'https:' ? 443 : 80),
      path: '/bck/contact',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    }, xssPayload);
    
    // Should sanitize or reject
    if (response.status === 400 || response.status === 422) {
      logResult('Input Validation', 'PASS', 'XSS payload was rejected or sanitized');
    } else {
      logResult('Input Validation', 'WARN', 'XSS payload may not be properly handled');
    }
  } catch (error) {
    logResult('Input Validation', 'FAIL', `Error testing input validation: ${error.message}`);
  }
}

async function runAllTests() {
  console.log('🔐 Starting Security Tests...\n');
  console.log(`API Base URL: ${API_BASE_URL}\n`);
  
  await testRateLimiting();
  await testSecurityHeaders();
  await testNoSQLInjection();
  await testCORS();
  await testInputValidation();
  
  // Print summary
  console.log('\n' + '='.repeat(50));
  console.log('📊 Test Summary');
  console.log('='.repeat(50));
  console.log(`✅ Passed: ${TEST_RESULTS.passed.length}`);
  console.log(`❌ Failed: ${TEST_RESULTS.failed.length}`);
  console.log(`⚠️  Warnings: ${TEST_RESULTS.warnings.length}`);
  
  if (TEST_RESULTS.failed.length > 0) {
    console.log('\n❌ Failed Tests:');
    TEST_RESULTS.failed.forEach(r => {
      console.log(`  - ${r.test}: ${r.message}`);
    });
  }
  
  if (TEST_RESULTS.warnings.length > 0) {
    console.log('\n⚠️  Warnings:');
    TEST_RESULTS.warnings.forEach(r => {
      console.log(`  - ${r.test}: ${r.message}`);
    });
  }
  
  console.log('\n' + '='.repeat(50));
  
  // Exit with appropriate code
  process.exit(TEST_RESULTS.failed.length > 0 ? 1 : 0);
}

// Run tests
runAllTests().catch(error => {
  console.error('Fatal error running tests:', error);
  process.exit(1);
});


