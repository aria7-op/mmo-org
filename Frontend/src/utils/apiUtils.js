/**
 * API Utilities
 * Helper functions for API operations, image URLs, multilingual content, etc.
 */

import { IMAGE_BASE_URL, API_BASE_URL, LANGUAGE_MAPPING } from '../config/api.config';

/**
 * Get current language from localStorage
 * @returns {string} - Current language code
 */
const getCurrentLanguage = () => {
  try {
    const storedLang = localStorage.getItem('i18nextLng');
    return storedLang || 'en';
  } catch (error) {
    return 'en';
  }
};

/**
 * Get full image URL from relative path
 * @param {string} imagePath - Relative image path from API
 * @returns {string} - Full image URL
 */
export const getImageUrl = (imagePath) => {
  if (!imagePath) {
    return null;
  }

  // If already a full URL, return as is
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }

  // If path already starts with /includes/images/, construct URL directly
  if (imagePath.startsWith('/includes/images/')) {
    // The backend might serve images from /bck/includes/images/ or /includes/images/
    // Try using API_BASE_URL first (which includes /bck), then fallback to direct domain
    // API_BASE_URL is 'https://backend.mmo.org.af/bck'
    // So try: 'https://backend.mmo.org.af/bck/includes/images/...'
    const apiBaseDomain = API_BASE_URL.replace('/bck', '');
    const apiPathUrl = `${API_BASE_URL}${imagePath}`;
    
    // Also try direct domain approach (without /bck)
    const backendDomain = IMAGE_BASE_URL.replace('/includes/images', '');
    const directUrl = `${backendDomain}${imagePath}`;
    
    // Use API_BASE_URL approach first (with /bck)
    const finalUrl = apiPathUrl;
    
    if (import.meta.env.DEV && typeof console !== 'undefined') {
      console.debug('[getImageUrl]', { 
        imagePath, 
        apiBaseDomain,
        apiPathUrl,
        backendDomain,
        directUrl,
        finalUrl 
      });
    }
    
    return finalUrl;
  }

  // Remove leading slash if present
  let cleanPath = imagePath.startsWith('/') ? imagePath.substring(1) : imagePath;

  // Remove 'includes/images/' prefix if it exists (API sometimes returns paths with this already)
  // Handle both 'includes/images/' and '/includes/images/' patterns
  if (cleanPath.startsWith('includes/images/')) {
    cleanPath = cleanPath.substring('includes/images/'.length);
  }

  // Combine base URL with image path
  const finalUrl = `${IMAGE_BASE_URL}/${cleanPath}`;
  
  // Debug logging in development
  if (import.meta.env.DEV && typeof console !== 'undefined') {
    console.debug('[getImageUrl]', { imagePath, cleanPath, finalUrl });
  }
  
  return finalUrl;
};

/**
 * Get image URL from API response object
 * @param {object|string|null} imageObject - Image object from API { url: "...", filename: "..." } or direct URL string
 * @returns {string|null} - Full image URL or null
 */
export const getImageUrlFromObject = (imageObject) => {
  if (!imageObject) {
    return null;
  }

  // If it's already a string, treat it as a direct URL
  if (typeof imageObject === 'string') {
    return getImageUrl(imageObject);
  }

  // If it's an object, check for url property
  if (typeof imageObject === 'object' && imageObject.url) {
    return getImageUrl(imageObject.url);
  }

  // If it's an object but no url property, check for other common properties
  if (typeof imageObject === 'object') {
    // Try common image URL properties
    const url = imageObject.url || imageObject.path || imageObject.src || imageObject.filename;
    if (url) {
      return getImageUrl(url);
    }
  }

  return null;
};

/**
 * Format multilingual content based on current language
 * @param {object} contentObject - Multilingual content object { en: "...", per: "...", ps: "..." }
 * @param {string} language - Language code (optional, defaults to current i18n language)
 * @returns {string} - Content in requested language, falls back to English
 */
export const formatMultilingualContent = (contentObject, language = null) => {
  if (!contentObject || typeof contentObject !== 'object') {
    return '';
  }

  // Get current language from localStorage if not provided
  const currentLang = language || getCurrentLanguage();
  
  // Map i18n language code to API language code
  const apiLang = LANGUAGE_MAPPING[currentLang] || 'en';

  // Return content in requested language, fallback to English
  return contentObject[apiLang] || contentObject.en || contentObject.per || contentObject.ps || '';
};

/**
 * Build query string from parameters object
 * @param {object} params - Query parameters object
 * @returns {string} - Query string (without leading ?)
 */
export const buildQueryString = (params) => {
  const queryParams = new URLSearchParams();
  
  Object.keys(params).forEach((key) => {
    const value = params[key];
    
    // Skip null, undefined, and empty string values
    if (value !== null && value !== undefined && value !== '') {
      // Handle arrays
      if (Array.isArray(value)) {
        value.forEach((item) => queryParams.append(key, item));
      } else {
        queryParams.append(key, value);
      }
    }
  });

  return queryParams.toString();
};

/**
 * Format date string for display
 * @param {string} dateString - ISO date string
 * @param {object} options - Intl.DateTimeFormat options
 * @returns {string} - Formatted date string
 */
export const formatDate = (dateString, options = {}) => {
  if (!dateString) {
    return '';
  }

  const date = new Date(dateString);
  
  if (isNaN(date.getTime())) {
    return dateString; // Return original if invalid date
  }

  const defaultOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...options,
  };

  const currentLang = getCurrentLanguage();
  const locale = currentLang === 'dr' ? 'fa-AF' : currentLang === 'ps' ? 'ps-AF' : 'en-US';

  return new Intl.DateTimeFormat(locale, defaultOptions).format(date);
};

/**
 * Format date to relative time (e.g., "2 days ago")
 * @param {string} dateString - ISO date string
 * @returns {string} - Relative time string
 */
export const formatRelativeTime = (dateString) => {
  if (!dateString) {
    return '';
  }

  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) {
    return 'Just now';
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes} ${diffInMinutes === 1 ? 'minute' : 'minutes'} ago`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours} ${diffInHours === 1 ? 'hour' : 'hours'} ago`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) {
    return `${diffInDays} ${diffInDays === 1 ? 'day' : 'days'} ago`;
  }

  const diffInWeeks = Math.floor(diffInDays / 7);
  if (diffInWeeks < 4) {
    return `${diffInWeeks} ${diffInWeeks === 1 ? 'week' : 'weeks'} ago`;
  }

  const diffInMonths = Math.floor(diffInDays / 30);
  if (diffInMonths < 12) {
    return `${diffInMonths} ${diffInMonths === 1 ? 'month' : 'months'} ago`;
  }

  const diffInYears = Math.floor(diffInDays / 365);
  return `${diffInYears} ${diffInYears === 1 ? 'year' : 'years'} ago`;
};

/**
 * Create FormData object for multipart/form-data requests
 * @param {object} data - Data object to convert
 * @param {File|File[]} files - File(s) to append
 * @param {string} fileFieldName - Field name for file(s)
 * @returns {FormData} - FormData object
 */
export const createFormData = (data, files = null, fileFieldName = 'image') => {
  const formData = new FormData();

  // Add JSON data as 'data' field (backend expects this)
  if (data) {
    // Create a copy of data and ensure category is properly formatted if it exists
    const dataToSend = { ...data };
    if (dataToSend.category) {
      // Ensure category has non-empty English value (backend requirement)
      const catEn = (dataToSend.category.en || '').trim();
      dataToSend.category = {
        en: catEn || 'Events', // Fallback to default if empty
        per: (dataToSend.category.per || '').trim() || 'رویدادها',
        ps: (dataToSend.category.ps || '').trim() || 'پیښې'
      };
    }
    
    // Debug logging in development
    if (import.meta.env.DEV && typeof console !== 'undefined') {
      console.debug('[createFormData] Creating FormData with data:', {
        hasTitle: !!dataToSend.title,
        hasDescription: !!dataToSend.description,
        hasCategory: !!dataToSend.category,
        categoryValue: dataToSend.category,
        categoryString: JSON.stringify(dataToSend.category),
        fullDataString: JSON.stringify(dataToSend),
        hasFiles: !!files
      });
    }
    
    formData.append('data', JSON.stringify(dataToSend));
  }

  // Add file(s) - only if files exist and are valid File objects
  if (files) {
    if (Array.isArray(files)) {
      files.forEach((file) => {
        // Only append valid File objects
        if (file instanceof File) {
          formData.append(fileFieldName, file);
        }
      });
    } else if (files instanceof File) {
      // Only append if it's a valid File object
      formData.append(fileFieldName, files);
    }
    // If files is not null but also not a File/File[], don't append anything
    // This handles cases where files might be undefined, null, or invalid
  }

  return formData;
};

/**
 * Create FormData with multiple named file fields
 * @param {object} data - JSON data object
 * @param {object} fileFields - Object with field names as keys and File objects as values
 * @returns {FormData} - FormData instance
 */
export const createFormDataWithMultipleFiles = (data, fileFields = {}) => {
  const formData = new FormData();

  // Add JSON data as 'data' field
  if (data) {
    formData.append('data', JSON.stringify(data));
  }

  // Add files with their respective field names
  Object.entries(fileFields).forEach(([fieldName, file]) => {
    if (file instanceof File) {
      formData.append(fieldName, file);
    }
  });

  return formData;
};

/**
 * Validate email format
 * @param {string} email - Email address
 * @returns {boolean} - True if valid
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate phone number format (Afghanistan format)
 * @param {string} phone - Phone number
 * @returns {boolean} - True if valid
 */
export const isValidPhone = (phone) => {
  // Accepts: +93xxxxxxxxx, 0093xxxxxxxxx, 0xxxxxxxxx
  const phoneRegex = /^(\+93|0093|0)?[7][0-9]{8}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
};

/**
 * Sanitize HTML string (basic)
 * @param {string} html - HTML string
 * @returns {string} - Sanitized string
 */
export const sanitizeHTML = (html) => {
  if (!html) return '';
  
  const div = document.createElement('div');
  div.textContent = html;
  return div.innerHTML;
};

/**
 * Truncate text to specified length
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 * @param {string} suffix - Suffix to add (default: '...')
 * @returns {string} - Truncated text
 */
export const truncateText = (text, maxLength = 100, suffix = '...') => {
  if (!text || text.length <= maxLength) {
    return text;
  }
  return text.substring(0, maxLength - suffix.length) + suffix;
};

/**
 * Parse pagination response
 * @param {object} response - API response with pagination
 * @returns {object} - Pagination info
 */
export const parsePagination = (response) => {
  if (!response || !response.pagination) {
    return {
      current: 1,
      pages: 1,
      total: 0,
    };
  }

  return {
    current: response.pagination.current || 1,
    pages: response.pagination.pages || 1,
    total: response.pagination.total || 0,
  };
};

