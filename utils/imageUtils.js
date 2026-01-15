import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Base images directory
const baseImagesDir = path.join(__dirname, '..', 'includes', 'images');

// Ensure base images directory exists
if (!fs.existsSync(baseImagesDir)) {
  fs.mkdirSync(baseImagesDir, { recursive: true });
}

/**
 * Save a base64 or data URI image to disk under includes/images/{collection}/{year}/{month}
 * Returns the relative URL path starting with /includes/images/...
 * @param {string} collectionName
 * @param {string} dataUriOrBase64
 * @param {string} [fallbackExt] - optional fallback extension (e.g., 'png')
 * @returns {string|null}
 */
export const saveBase64Image = (collectionName, dataUriOrBase64, fallbackExt = 'png') => {
  try {
    if (!dataUriOrBase64 || typeof dataUriOrBase64 !== 'string') return null;

    // Detect data URI format: data:image/png;base64,AAAA...
    let mime = 'image/' + fallbackExt;
    let base64Data = dataUriOrBase64;

    const dataUriMatch = dataUriOrBase64.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.*)$/);
    if (dataUriMatch) {
      mime = dataUriMatch[1];
      base64Data = dataUriMatch[2];
    }

    // Derive extension from mime
    const extFromMime = mime.split('/')[1] || fallbackExt;
    const ext = extFromMime.toLowerCase().replace('svg+xml', 'svg');

    // Prepare directories
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const collectionDir = path.join(baseImagesDir, collectionName);
    const yearDir = path.join(collectionDir, year.toString());
    const monthDir = path.join(yearDir, month);
    [collectionDir, yearDir, monthDir].forEach((dir) => {
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    });

    // Generate unique filename
    const timestamp = Date.now();
    const rand = Math.random().toString(36).slice(2, 10);
    const filename = `img_${timestamp}_${rand}.${ext}`;

    // Write file
    const filePath = path.join(monthDir, filename);
    fs.writeFileSync(filePath, Buffer.from(base64Data, 'base64'));

    // Return relative URL path consistent with static serving
    return `/includes/images/${collectionName}/${year}/${month}/${filename}`;
  } catch (e) {
    console.error('Failed to save base64 image:', e);
    return null;
  }
};

/**
 * Get the full path for an image
 * @param {string} imagePath - Relative image path (e.g., /images/gallery/2024/01/image.jpg)
 * @returns {string} - Full file system path
 */
export const getFullImagePath = (imagePath) => {
  if (!imagePath) return null;
  
  // Remove leading slash if present
  const cleanPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
  return path.join(baseImagesDir, cleanPath);
};

/**
 * Check if an image file exists
 * @param {string} imagePath - Relative image path
 * @returns {boolean} - True if file exists
 */
export const imageExists = (imagePath) => {
  if (!imagePath) return false;
  
  const fullPath = getFullImagePath(imagePath);
  return fs.existsSync(fullPath);
};

/**
 * Get image file size
 * @param {string} imagePath - Relative image path
 * @returns {number|null} - File size in bytes or null if not found
 */
export const getImageSize = (imagePath) => {
  if (!imagePath) return null;
  
  const fullPath = getFullImagePath(imagePath);
  try {
    const stats = fs.statSync(fullPath);
    return stats.size;
  } catch (error) {
    return null;
  }
};

/**
 * Delete an image file
 * @param {string} imagePath - Relative image path
 * @returns {boolean} - True if successfully deleted
 */
export const deleteImage = (imagePath) => {
  if (!imagePath) return false;
  
  const fullPath = getFullImagePath(imagePath);
  try {
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error deleting image:', error);
    return false;
  }
};

/**
 * Get all images in a collection directory
 * @param {string} collectionName - Name of the collection
 * @returns {Array} - Array of image objects with metadata
 */
export const getCollectionImages = (collectionName) => {
  const collectionDir = path.join(baseImagesDir, collectionName);
  const images = [];
  
  if (!fs.existsSync(collectionDir)) {
    return images;
  }
  
  try {
    const years = fs.readdirSync(collectionDir);
    
    years.forEach(year => {
      const yearDir = path.join(collectionDir, year);
      if (fs.statSync(yearDir).isDirectory()) {
        const months = fs.readdirSync(yearDir);
        
        months.forEach(month => {
          const monthDir = path.join(yearDir, month);
          if (fs.statSync(monthDir).isDirectory()) {
            const files = fs.readdirSync(monthDir);
            
            files.forEach(file => {
              const filePath = path.join(monthDir, file);
              const stats = fs.statSync(filePath);
              
              if (stats.isFile()) {
                images.push({
                  filename: file,
                  path: `/images/${collectionName}/${year}/${month}/${file}`,
                  size: stats.size,
                  created: stats.birthtime,
                  modified: stats.mtime
                });
              }
            });
          }
        });
      }
    });
    
    // Sort by creation date (newest first)
    images.sort((a, b) => new Date(b.created) - new Date(a.created));
    
  } catch (error) {
    console.error('Error reading collection images:', error);
  }
  
  return images;
};

/**
 * Clean up empty directories
 * @param {string} collectionName - Name of the collection
 */
export const cleanupEmptyDirectories = (collectionName) => {
  const collectionDir = path.join(baseImagesDir, collectionName);
  
  if (!fs.existsSync(collectionDir)) {
    return;
  }
  
  try {
    const years = fs.readdirSync(collectionDir);
    
    years.forEach(year => {
      const yearDir = path.join(collectionDir, year);
      if (fs.statSync(yearDir).isDirectory()) {
        const months = fs.readdirSync(yearDir);
        
        months.forEach(month => {
          const monthDir = path.join(yearDir, month);
          if (fs.statSync(monthDir).isDirectory()) {
            const files = fs.readdirSync(monthDir);
            
            // If month directory is empty, remove it
            if (files.length === 0) {
              fs.rmdirSync(monthDir);
            }
          }
        });
        
        // Check if year directory is empty after cleaning months
        const remainingMonths = fs.readdirSync(yearDir);
        if (remainingMonths.length === 0) {
          fs.rmdirSync(yearDir);
        }
      }
    });
    
    // Check if collection directory is empty after cleaning years
    const remainingYears = fs.readdirSync(collectionDir);
    if (remainingYears.length === 0) {
      fs.rmdirSync(collectionDir);
    }
    
  } catch (error) {
    console.error('Error cleaning up directories:', error);
  }
};

/**
 * Get storage statistics for a collection
 * @param {string} collectionName - Name of the collection
 * @returns {Object} - Storage statistics
 */
export const getCollectionStorageStats = (collectionName) => {
  const images = getCollectionImages(collectionName);
  
  const stats = {
    totalImages: images.length,
    totalSize: 0,
    averageSize: 0,
    oldestImage: null,
    newestImage: null,
    sizeByYear: {},
    sizeByMonth: {}
  };
  
  if (images.length > 0) {
    stats.totalSize = images.reduce((sum, img) => sum + img.size, 0);
    stats.averageSize = Math.round(stats.totalSize / images.length);
    stats.oldestImage = images[images.length - 1];
    stats.newestImage = images[0];
    
    // Group by year and month
    images.forEach(img => {
      const year = new Date(img.created).getFullYear();
      const month = new Date(img.created).getMonth() + 1;
      
      if (!stats.sizeByYear[year]) {
        stats.sizeByYear[year] = { count: 0, size: 0 };
      }
      stats.sizeByYear[year].count++;
      stats.sizeByYear[year].size += img.size;
      
      const monthKey = `${year}-${month}`;
      if (!stats.sizeByMonth[monthKey]) {
        stats.sizeByMonth[monthKey] = { count: 0, size: 0 };
      }
      stats.sizeByMonth[monthKey].count++;
      stats.sizeByMonth[monthKey].size += img.size;
    });
  }
  
  return stats;
};

/**
 * Format file size in human readable format
 * @param {number} bytes - File size in bytes
 * @returns {string} - Formatted size string
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};