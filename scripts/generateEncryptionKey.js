#!/usr/bin/env node

/**
 * Generate a secure encryption key for API encryption
 * This script generates a 256-bit (32 bytes) encryption key
 * that can be used for AES-256-GCM encryption
 * 
 * Usage: node scripts/generateEncryptionKey.js
 */

import crypto from 'crypto';

// Generate a 256-bit (32 bytes) random key
const key = crypto.randomBytes(32).toString('hex');

console.log('');
console.log('='.repeat(80));
console.log('🔐 ENCRYPTION KEY GENERATOR');
console.log('='.repeat(80));
console.log('');
console.log('Your new 256-bit encryption key (hex):');
console.log('');
console.log(key);
console.log('');
console.log('='.repeat(80));
console.log('');
console.log('📋 Setup Instructions:');
console.log('');
console.log('1. Backend (.env file):');
console.log('   Add these lines to your backend/.env file:');
console.log('');
console.log('   ENCRYPTION_KEY=' + key);
console.log('   ENABLE_ENCRYPTION=true');
console.log('');
console.log('2. Admin Panel (.env file):');
console.log('   Add these lines to your admin-panel/.env file:');
console.log('');
console.log('   REACT_APP_ENCRYPTION_KEY=' + key);
console.log('   REACT_APP_ENABLE_ENCRYPTION=true');
console.log('');
console.log('⚠️  IMPORTANT SECURITY NOTES:');
console.log('   - Keep this key SECRET and secure');
console.log('   - Never commit .env files to version control');
console.log('   - Use the same key on both frontend and backend');
console.log('   - Rotate the key periodically for better security');
console.log('   - Store backups of the key in a secure location');
console.log('');
console.log('='.repeat(80));
console.log('');

