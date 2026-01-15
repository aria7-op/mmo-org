// Test script to verify encryption works in production
import { getEncryptedRoute, getOriginalPath } from './src/utils/urlEncryption.js';

// Test encryption/decryption
const testPath = '/about';
const encrypted = getEncryptedRoute(testPath);
const decrypted = getOriginalPath(encrypted);

console.log('=== Encryption Test ===');
console.log('Original:', testPath);
console.log('Encrypted:', encrypted);
console.log('Decrypted:', decrypted);
console.log('Match:', testPath === decrypted);

// Test a few more paths
const testPaths = ['/about', '/contact', '/programs', '/resources'];
testPaths.forEach(path => {
  const enc = getEncryptedRoute(path);
  const dec = getOriginalPath(enc);
  console.log(`${path} -> ${enc} -> ${dec} ${path === dec ? '✅' : '❌'}`);
});
