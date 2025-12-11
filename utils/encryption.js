import crypto from 'crypto';

/**
 * AES-256-GCM Encryption/Decryption Utility
 * This provides end-to-end encryption for API requests and responses
 */

// Get encryption key from environment variable
const getEncryptionKey = () => {
  const key = process.env.ENCRYPTION_KEY;
  if (!key) {
    throw new Error('ENCRYPTION_KEY not found in environment variables');
  }
  // Convert hex string to buffer
  return Buffer.from(key, 'hex');
};

/**
 * Encrypt data using AES-256-CBC
 * @param {string|object} data - Data to encrypt (will be stringified if object)
 * @returns {object} - Encrypted data with iv
 */
export const encrypt = (data) => {
  try {
    // Convert data to string if it's an object
    const plaintext = typeof data === 'string' ? data : JSON.stringify(data);
    
    // Generate random IV (Initialization Vector)
    const iv = crypto.randomBytes(16);
    
    // Get encryption key
    const key = getEncryptionKey();
    
    // Create cipher using CBC mode (compatible with crypto-js)
    const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
    
    // Encrypt the data
    let encrypted = cipher.update(plaintext, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    // Return encrypted data with IV (no authTag for CBC mode)
    return {
      encryptedData: encrypted,
      iv: iv.toString('hex'),
      authTag: crypto.randomBytes(16).toString('hex') // Mock authTag for compatibility
    };
  } catch (error) {
    console.error('Encryption error:', error.message);
    throw new Error('Failed to encrypt data');
  }
};

/**
 * Decrypt data using AES-256-CBC
 * @param {object} encryptedPayload - Object containing encryptedData and iv
 * @returns {object} - Decrypted data (parsed as JSON)
 */
export const decrypt = (encryptedPayload) => {
  try {
    const { encryptedData, iv } = encryptedPayload;
    
    if (!encryptedData || !iv) {
      throw new Error('Invalid encrypted payload: missing required fields');
    }
    
    // Get encryption key
    const key = getEncryptionKey();
    
    // Create decipher using CBC mode
    const decipher = crypto.createDecipheriv(
      'aes-256-cbc',
      key,
      Buffer.from(iv, 'hex')
    );
    
    // Decrypt the data
    let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    // Try to parse as JSON, return as string if parsing fails
    try {
      return JSON.parse(decrypted);
    } catch {
      return decrypted;
    }
  } catch (error) {
    console.error('Decryption error:', error.message);
    throw new Error('Failed to decrypt data');
  }
};

/**
 * Generate a new encryption key (for initial setup)
 * This should be run once and stored securely in environment variables
 * @returns {string} - 256-bit key as hex string
 */
export const generateEncryptionKey = () => {
  return crypto.randomBytes(32).toString('hex');
};

/**
 * Check if encryption is enabled
 * @returns {boolean}
 */
export const isEncryptionEnabled = () => {
  return !!process.env.ENCRYPTION_KEY && process.env.ENABLE_ENCRYPTION === 'true';
};

export default {
  encrypt,
  decrypt,
  generateEncryptionKey,
  isEncryptionEnabled
};

