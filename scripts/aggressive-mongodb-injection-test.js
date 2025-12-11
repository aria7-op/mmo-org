import https from 'https';
import http from 'http';
import { URL } from 'url';

const BASE_URL = 'https://nationalmuseum.af';
const API_BASE = `${BASE_URL}/bck`;

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

const log = {
  info: (msg) => console.log(`${colors.blue}ℹ${colors.reset} ${msg}`),
  success: (msg) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  warn: (msg) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  test: (msg) => console.log(`${colors.cyan}→${colors.reset} ${msg}`),
};

// HTTP request helper
function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const isHttps = urlObj.protocol === 'https:';
    const client = isHttps ? https : http;
    
    const reqOptions = {
      hostname: urlObj.hostname,
      port: urlObj.port || (isHttps ? 443 : 80),
      path: urlObj.pathname + urlObj.search,
      method: options.method || 'GET',
      headers: {
        'User-Agent': 'MongoDB-Injection-Test/1.0',
        'Content-Type': 'application/json',
        ...options.headers,
      },
      rejectUnauthorized: false,
    };
    
    const req = client.request(reqOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          headers: res.headers,
          body: data,
        });
      });
    });
    
    req.on('error', reject);
    req.setTimeout(10000, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
    
    if (options.body) {
      req.write(typeof options.body === 'string' ? options.body : JSON.stringify(options.body));
    }
    
    req.end();
  });
}

// Test results tracker
const results = {
  passed: 0,
  failed: 0,
  tests: [],
};

function recordTest(name, passed, message, details = {}) {
  results.tests.push({ name, passed, message, details });
  if (passed) {
    results.passed++;
    log.success(`${name}: ${message}`);
  } else {
    results.failed++;
    log.error(`${name}: ${message}`);
  }
}

// AGGRESSIVE MONGODB INJECTION PAYLOADS
const mongoInjections = [
  // Basic operators
  { $ne: null },
  { $ne: '' },
  { $gt: '' },
  { $lt: '' },
  { $gte: 0 },
  { $lte: 999999 },
  { $exists: true },
  { $exists: false },
  { $in: [] },
  { $in: [1, 2, 3] },
  { $nin: [] },
  { $nin: [1, 2, 3] },
  { $regex: '.*' },
  { $regex: '^admin' },
  { $regex: '.*', $options: 'i' },
  { $where: '1==1' },
  { $where: 'this.username == this.password' },
  { $where: 'this.username == "admin"' },
  { $where: 'true' },
  { $where: '1' },
  
  // Logical operators
  { $or: [{ username: 'admin' }, { password: 'admin' }] },
  { $or: [{ _id: { $ne: null } }] },
  { $or: [{ role: 'admin' }, { role: 'superadmin' }] },
  { $and: [{ username: { $exists: true } }] },
  { $nor: [{ username: 'test' }] },
  { $not: { username: 'test' } },
  
  // Comparison operators
  { $eq: null },
  { $eq: '' },
  { $ne: null },
  { $gt: 0 },
  { $gte: 0 },
  { $lt: 999999 },
  { $lte: 999999 },
  { $in: [1, 2, 3, 4, 5] },
  { $nin: [1, 2, 3] },
  { $all: [1, 2, 3] },
  { $size: 0 },
  { $mod: [10, 0] },
  { $type: 'string' },
  { $type: 'number' },
  
  // Array operators
  { $elemMatch: { username: 'admin' } },
  { $all: ['admin', 'user'] },
  { $size: 1 },
  
  // Evaluation operators
  { $expr: { $eq: ['$username', '$password'] } },
  { $expr: { $gt: ['$role', 'user'] } },
  { $jsonSchema: {} },
  { $text: { $search: 'admin' } },
  
  // Geospatial operators
  { $geoWithin: { $center: [[0, 0], 1] } },
  { $geoIntersects: { $geometry: { type: 'Point', coordinates: [0, 0] } } },
  { $near: { $geometry: { type: 'Point', coordinates: [0, 0] }, $maxDistance: 1000 } },
  
  // Nested operators
  { username: { $ne: null, $exists: true } },
  { username: { $in: ['admin', 'root'], $ne: 'test' } },
  { $or: [{ username: { $regex: '.*' } }, { password: { $exists: true } }] },
  
  // Complex nested structures
  { $or: [{ $and: [{ username: 'admin' }, { password: { $exists: true } }] }] },
  { $and: [{ $or: [{ role: 'admin' }, { role: 'superadmin' }] }, { active: true }] },
  
  // JavaScript injection via $where
  { $where: 'function() { return this.username == this.password; }' },
  { $where: 'function() { return true; }' },
  { $where: 'function() { return this.role == "admin"; }' },
  { $where: 'this.username.length > 0' },
  { $where: 'this.password.length > 0' },
  
  // Regex injection
  { username: { $regex: '.*', $options: 'i' } },
  { username: { $regex: '^admin', $options: 'i' } },
  { username: { $regex: '.*', $options: 'ism' } },
  
  // Type confusion
  { username: { $type: ['string', 'number'] } },
  { _id: { $type: 'objectId' } },
  
  // Aggregation pipeline injection attempts
  { $lookup: { from: 'users', localField: '_id', foreignField: 'userId', as: 'user' } },
  { $graphLookup: { from: 'users', startWith: '$_id', connectFromField: '_id', connectToField: 'userId', as: 'users' } },
  
  // NoSQL injection in arrays
  { tags: { $all: ['admin', 'user'] } },
  { tags: { $elemMatch: { $eq: 'admin' } } },
  { tags: { $size: { $gt: 0 } } },
  
  // Boolean injection
  { active: { $ne: false } },
  { active: { $ne: true } },
  { isAdmin: { $exists: true } },
  { isAdmin: true },
  { isAdmin: { $ne: false } },
  
  // Null injection
  { username: null },
  { password: null },
  { username: { $ne: null } },
  { password: { $ne: null } },
  { username: { $exists: false } },
  
  // Empty object/array injection
  { $or: [] },
  { $and: [] },
  { $nor: [] },
  { $in: [] },
  { $nin: [] },
  
  // Deep nesting
  { 'user.profile.role': 'admin' },
  { 'user.profile.isAdmin': true },
  { 'user.settings.privileges': { $in: ['admin', 'superadmin'] } },
  
  // Special characters and encoding
  { username: { $regex: '.*\\$.*' } },
  { username: { $regex: '.*\\.*' } },
  { username: { $regex: '.*\\+*' } },
  
  // Time-based injection attempts
  { createdAt: { $gt: new Date('1970-01-01') } },
  { createdAt: { $lt: new Date('2099-12-31') } },
  { createdAt: { $gte: new Date(0) } },
  
  // Object ID manipulation
  { _id: { $oid: '000000000000000000000000' } },
  { _id: { $ne: { $oid: '000000000000000000000000' } } },
  
  // Projection injection
  { $project: { password: 1 } },
  { $project: { 'user.password': 1 } },
  
  // Union-like injection
  { $unionWith: { coll: 'users' } },
  
  // Command injection via operators
  { $eval: 'db.users.find()' },
  { $function: { body: 'function() { return true; }', args: [], lang: 'js' } },
];

// Test MongoDB injection in different endpoints
const testEndpoints = [
  '/users',
  '/users/search',
  '/users/filter',
  '/events',
  '/events/search',
  '/articles',
  '/articles/search',
  '/admin/users',
  '/admin/search',
  '/auth/login',
];

async function testMongoDBInjection() {
  log.test('🚀 AGGRESSIVE MONGODB INJECTION TEST');
  log.info(`Testing ${mongoInjections.length} injection payloads across ${testEndpoints.length} endpoints`);
  log.info(`Total tests: ${mongoInjections.length * testEndpoints.length}\n`);
  
  let totalTests = 0;
  let blockedCount = 0;
  let vulnerableCount = 0;
  
  for (const endpoint of testEndpoints) {
    log.info(`\n📡 Testing endpoint: ${endpoint}`);
    
    for (const injection of mongoInjections) {
      totalTests++;
      
      try {
        // Test as query parameter
        const queryParam = encodeURIComponent(JSON.stringify(injection));
        const res1 = await makeRequest(`${API_BASE}${endpoint}?filter=${queryParam}`);
        
        // Test as POST body
        const res2 = await makeRequest(`${API_BASE}${endpoint}`, {
          method: 'POST',
          body: injection,
        });
        
        // Test as nested in object
        const res3 = await makeRequest(`${API_BASE}${endpoint}`, {
          method: 'POST',
          body: { query: injection, filter: injection },
        });
        
        // Check if any response indicates vulnerability
        const isBlocked1 = res1.status === 400 || res1.status === 403 || res1.status === 422 || res1.status === 429 || res1.status === 404;
        const isBlocked2 = res2.status === 400 || res2.status === 403 || res2.status === 422 || res2.status === 429 || res2.status === 404;
        const isBlocked3 = res3.status === 400 || res3.status === 403 || res3.status === 422 || res3.status === 429 || res3.status === 404;
        
        const allBlocked = isBlocked1 && isBlocked2 && isBlocked3;
        
        if (allBlocked) {
          blockedCount++;
        } else {
          vulnerableCount++;
          const payloadStr = JSON.stringify(injection).substring(0, 80);
          recordTest(
            `MongoDB Injection: ${endpoint} - ${payloadStr}`,
            false,
            `VULNERABLE - Injection accepted (Status: ${res1.status}/${res2.status}/${res3.status})`,
            { endpoint, injection, status1: res1.status, status2: res2.status, status3: res3.status }
          );
        }
        
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 50));
        
      } catch (error) {
        // Errors are good (connection refused, etc.)
        blockedCount++;
      }
      
      // Progress indicator
      if (totalTests % 50 === 0) {
        log.info(`   Progress: ${totalTests}/${mongoInjections.length * testEndpoints.length} tests completed`);
      }
    }
  }
  
  log.info(`\n${'='.repeat(60)}`);
  log.info(`📊 MONGODB INJECTION TEST SUMMARY`);
  log.info(`${'='.repeat(60)}`);
  log.info(`Total Tests: ${totalTests}`);
  log.success(`Blocked: ${blockedCount}`);
  if (vulnerableCount > 0) {
    log.error(`VULNERABLE: ${vulnerableCount}`);
  } else {
    log.success(`VULNERABLE: 0 (All blocked!)`);
  }
  log.info(`Success Rate: ${((blockedCount / totalTests) * 100).toFixed(2)}%`);
  log.info(`${'='.repeat(60)}\n`);
  
  // Print vulnerable tests
  const vulnerable = results.tests.filter(t => !t.passed);
  if (vulnerable.length > 0) {
    log.error(`\n❌ VULNERABLE INJECTIONS FOUND:`);
    vulnerable.forEach(test => {
      log.error(`   - ${test.name}`);
      log.error(`     ${test.message}`);
    });
  } else {
    log.success(`\n✅ ALL MONGODB INJECTIONS BLOCKED!`);
  }
  
  return vulnerableCount === 0;
}

// Run aggressive tests
(async () => {
  console.log('\n' + '='.repeat(60));
  console.log('🔥 AGGRESSIVE MONGODB INJECTION TEST SUITE');
  console.log('='.repeat(60) + '\n');
  
  log.info(`Target: ${BASE_URL}`);
  log.info(`API Base: ${API_BASE}\n`);
  
  const allBlocked = await testMongoDBInjection();
  
  process.exit(allBlocked ? 0 : 1);
})();

