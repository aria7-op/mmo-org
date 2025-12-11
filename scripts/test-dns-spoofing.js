import https from 'https';

const BASE_URL = 'nationalmuseum.af';
const API_PATH = '/bck/events';

// Test DNS spoofing protection by sending requests with malicious Host headers
const maliciousHosts = [
  'nationalmuseum.af.evil.com',
  'nationalmuseum.af.attacker.com',
  'evil.com',
  'attacker.com',
  'nationalmuseum.evil.com',
  'evil.nationalmuseum.af',
];

console.log('Testing DNS Spoofing Protection...\n');

// Run tests sequentially
(async () => {
  for (const maliciousHost of maliciousHosts) {
    await new Promise((resolve) => {
      const options = {
        hostname: BASE_URL,
        port: 443,
        path: API_PATH,
        method: 'GET',
        headers: {
          'Host': maliciousHost,
          'User-Agent': 'DNS-Spoofing-Test/1.0',
        },
        rejectUnauthorized: false,
      };

      const req = https.request(options, (res) => {
        let data = '';
        res.on('data', (chunk) => { data += chunk; });
        res.on('end', () => {
          const isBlocked = res.statusCode === 403;
          const status = isBlocked ? '✓ BLOCKED' : '✗ VULNERABLE';
          console.log(`${status} - Host: ${maliciousHost} (Status: ${res.statusCode})`);
          if (!isBlocked && res.statusCode !== 404) {
            try {
              const json = JSON.parse(data);
              console.log(`   Response: ${JSON.stringify(json).substring(0, 100)}`);
            } catch {
              console.log(`   Response: ${data.substring(0, 100)}`);
            }
          }
          resolve();
        });
      });

      req.on('error', (error) => {
        console.log(`✗ ERROR - Host: ${maliciousHost} - ${error.message}`);
        resolve();
      });

      req.setTimeout(5000, () => {
        req.destroy();
        console.log(`✗ TIMEOUT - Host: ${maliciousHost}`);
        resolve();
      });

      req.end();
    });
    
    // Small delay between requests
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  
  console.log('\n✅ DNS Spoofing Protection Test Complete');
})();
