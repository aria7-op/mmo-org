/**
 * Security Setup Script
 * Helps configure security settings for the application
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');
const envExamplePath = path.join(rootDir, 'env.example');
const envPath = path.join(rootDir, '.env');

function generateSecret(length = 32) {
  return crypto.randomBytes(length).toString('hex');
}

function readEnvExample() {
  try {
    return fs.readFileSync(envExamplePath, 'utf8');
  } catch (error) {
    console.error('❌ Error reading env.example:', error.message);
    process.exit(1);
  }
}

function readEnv() {
  try {
    if (fs.existsSync(envPath)) {
      return fs.readFileSync(envPath, 'utf8');
    }
    return null;
  } catch (error) {
    return null;
  }
}

function writeEnv(content) {
  try {
    fs.writeFileSync(envPath, content, 'utf8');
    console.log('✅ .env file created/updated successfully');
  } catch (error) {
    console.error('❌ Error writing .env file:', error.message);
    process.exit(1);
  }
}

function updateEnvValue(envContent, key, value) {
  const lines = envContent.split('\n');
  let found = false;
  
  const updatedLines = lines.map(line => {
    if (line.trim().startsWith(`${key}=`)) {
      found = true;
      return `${key}=${value}`;
    }
    return line;
  });
  
  if (!found) {
    // Add the key if it doesn't exist
    updatedLines.push(`${key}=${value}`);
  }
  
  return updatedLines.join('\n');
}

function setupSecuritySecrets() {
  console.log('🔐 Setting up security secrets...\n');
  
  let envContent = readEnv() || readEnvExample();
  
  // Check if secrets are already set
  const jwtSecretMatch = envContent.match(/^JWT_SECRET=(.+)$/m);
  const csrfSecretMatch = envContent.match(/^CSRF_SECRET=(.+)$/m);
  const encryptionKeyMatch = envContent.match(/^ENCRYPTION_KEY=(.+)$/m);
  
  let needsUpdate = false;
  
  // Generate JWT_SECRET if not set
  if (!jwtSecretMatch || !jwtSecretMatch[1] || jwtSecretMatch[1].trim() === '') {
    const jwtSecret = generateSecret();
    envContent = updateEnvValue(envContent, 'JWT_SECRET', jwtSecret);
    console.log('✅ Generated JWT_SECRET');
    needsUpdate = true;
  } else {
    console.log('ℹ️  JWT_SECRET already set (skipping)');
  }
  
  // Generate CSRF_SECRET if not set
  if (!csrfSecretMatch || !csrfSecretMatch[1] || csrfSecretMatch[1].trim() === '') {
    const csrfSecret = generateSecret();
    envContent = updateEnvValue(envContent, 'CSRF_SECRET', csrfSecret);
    console.log('✅ Generated CSRF_SECRET');
    needsUpdate = true;
  } else {
    console.log('ℹ️  CSRF_SECRET already set (skipping)');
  }
  
  // Generate ENCRYPTION_KEY if not set
  if (!encryptionKeyMatch || !encryptionKeyMatch[1] || encryptionKeyMatch[1].trim() === '') {
    const encryptionKey = generateSecret();
    envContent = updateEnvValue(envContent, 'ENCRYPTION_KEY', encryptionKey);
    console.log('✅ Generated ENCRYPTION_KEY');
    needsUpdate = true;
  } else {
    console.log('ℹ️  ENCRYPTION_KEY already set (skipping)');
  }
  
  if (needsUpdate) {
    writeEnv(envContent);
    console.log('\n✅ Security secrets configured successfully!');
    console.log('⚠️  IMPORTANT: Keep your .env file secure and never commit it to version control!');
  } else {
    console.log('\n✅ All security secrets are already configured!');
  }
}

function verifyEnvSetup() {
  console.log('\n🔍 Verifying environment setup...\n');
  
  if (!fs.existsSync(envPath)) {
    console.log('⚠️  .env file does not exist. Creating from env.example...');
    const exampleContent = readEnvExample();
    writeEnv(exampleContent);
    console.log('✅ .env file created. Please review and update the values.');
    return false;
  }
  
  const envContent = readEnv();
  const requiredVars = [
    'JWT_SECRET',
    'CSRF_SECRET',
    'ENCRYPTION_KEY',
    'MONGO_ROOT_PASSWORD',
    'MONGODB_URI'
  ];
  
  const missing = [];
  const empty = [];
  
  requiredVars.forEach(varName => {
    const match = envContent.match(new RegExp(`^${varName}=(.+)$`, 'm'));
    if (!match) {
      missing.push(varName);
    } else if (!match[1] || match[1].trim() === '' || match[1].includes('CHANGE_THIS')) {
      empty.push(varName);
    }
  });
  
  if (missing.length > 0) {
    console.log('❌ Missing environment variables:', missing.join(', '));
  }
  
  if (empty.length > 0) {
    console.log('⚠️  Empty or default values found:', empty.join(', '));
    console.log('   Please update these values in your .env file');
  }
  
  if (missing.length === 0 && empty.length === 0) {
    console.log('✅ All required environment variables are set!');
    return true;
  }
  
  return false;
}

// Main execution
console.log('🚀 Security Setup Script\n');
console.log('='.repeat(50));

// Step 1: Verify .env exists
if (!fs.existsSync(envPath)) {
  console.log('\n📝 Step 1: Creating .env file from env.example...');
  const exampleContent = readEnvExample();
  writeEnv(exampleContent);
}

// Step 2: Setup security secrets
console.log('\n📝 Step 2: Setting up security secrets...');
setupSecuritySecrets();

// Step 3: Verify setup
console.log('\n📝 Step 3: Verifying setup...');
const isComplete = verifyEnvSetup();

console.log('\n' + '='.repeat(50));
if (isComplete) {
  console.log('✅ Security setup complete!');
  console.log('\n📋 Next steps:');
  console.log('   1. Review your .env file and update any default values');
  console.log('   2. Set strong passwords for database and admin accounts');
  console.log('   3. Configure CORS_ORIGIN if needed');
  console.log('   4. Run: npm start (or npm run dev)');
  console.log('   5. Test with: node scripts/security-test.js');
} else {
  console.log('⚠️  Setup incomplete. Please review the warnings above.');
  console.log('\n📋 Action required:');
  console.log('   1. Update your .env file with the required values');
  console.log('   2. Set strong passwords (especially MONGO_ROOT_PASSWORD)');
  console.log('   3. Run this script again to verify');
}

console.log('\n🔒 Security Reminders:');
console.log('   - Never commit .env file to version control');
console.log('   - Use different secrets for different environments');
console.log('   - Rotate secrets regularly');
console.log('   - Keep backups of your secrets in a secure location');


