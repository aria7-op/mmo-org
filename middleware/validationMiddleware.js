import { body, param, query, validationResult } from 'express-validator';

// Common validation patterns
const VALIDATION_PATTERNS = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^[\+]?[1-9][\d]{0,15}$/,
  url: /^https?:\/\/.+/,
  alphanumeric: /^[a-zA-Z0-9\s\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+$/,
  name: /^[a-zA-Z\s\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+$/,
  date: /^\d{4}-\d{2}-\d{2}$/,
  time: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/,
  positiveNumber: /^[1-9]\d*$/,
  decimal: /^\d+(\.\d{1,2})?$/
};

// Middleware to parse JSON data from req.body.data and merge into req.body
export const parseFormDataJson = (req, res, next) => {
  // If req.body.data exists and is a string, parse it and merge into req.body
  if (req.body && req.body.data && typeof req.body.data === 'string') {
    try {
      const parsedData = JSON.parse(req.body.data);
      // Merge parsed data into req.body, preserving file uploads
      req.body = { ...req.body, ...parsedData };
      // Keep the original data field for backward compatibility
      req.body.originalData = req.body.data;
    } catch (error) {
      // If parsing fails, continue without merging (validation will catch this)
      console.error('Error parsing JSON data from req.body.data:', error);
    }
  }
  next();
};

// Helper function to flatten nested objects for express-validator
const flattenObject = (obj, prefix = '') => {
  const flattened = {};
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const newKey = prefix ? `${prefix}.${key}` : key;
      if (obj[key] && typeof obj[key] === 'object' && !Array.isArray(obj[key]) && !(obj[key] instanceof Date)) {
        // Recursively flatten nested objects
        Object.assign(flattened, flattenObject(obj[key], newKey));
      } else {
        flattened[newKey] = obj[key];
      }
    }
  }
  return flattened;
};

// Simple custom validation for parsed JSON data
const validateEventData = (parsedData) => {
  const errors = [];
  
  console.log('validateEventData called with:', JSON.stringify(parsedData, null, 2));
  
  // Validate multilingual fields
  const validateMultilingual = (field, minLength, maxLength) => {
    const fieldValue = parsedData[field];
    console.log(`Validating ${field}:`, fieldValue);
    
    if (!fieldValue || typeof fieldValue !== 'object') {
      console.log(`${field} is not an object or is missing`);
      errors.push({
        field: `${field}.en`,
        message: `${field} (English) is required`,
        value: ''
      });
      return;
    }
    
    if (!fieldValue.en || (typeof fieldValue.en === 'string' && fieldValue.en.trim() === '')) {
      console.log(`${field}.en is empty or missing`);
      errors.push({
        field: `${field}.en`,
        message: `${field} (English) is required`,
        value: fieldValue.en || ''
      });
    } else if (fieldValue.en.length < minLength) {
      errors.push({
        field: `${field}.en`,
        message: `${field} (English) must be at least ${minLength} characters`,
        value: fieldValue.en
      });
    } else if (fieldValue.en.length > maxLength) {
      errors.push({
        field: `${field}.en`,
        message: `${field} (English) must be no more than ${maxLength} characters`,
        value: fieldValue.en
      });
    } else {
      console.log(`${field}.en validation passed:`, fieldValue.en);
    }
  };
  
  // Validate multilingual fields
  validateMultilingual('title', 3, 200);
  validateMultilingual('description', 10, 5000);
  validateMultilingual('location', 2, 200);
  validateMultilingual('organizeBy', 2, 200);
  
  // Validate eventDate
  if (!parsedData.eventDate || (typeof parsedData.eventDate === 'string' && parsedData.eventDate.trim() === '')) {
    errors.push({
      field: 'eventDate',
      message: 'eventDate is required',
      value: parsedData.eventDate || ''
    });
  } else if (!VALIDATION_PATTERNS.date.test(parsedData.eventDate.trim())) {
    errors.push({
      field: 'eventDate',
      message: 'Please provide a valid date (YYYY-MM-DD)',
      value: parsedData.eventDate
    });
  }
  
  // Validate startTime
  if (!parsedData.startTime || (typeof parsedData.startTime === 'string' && parsedData.startTime.trim() === '')) {
    errors.push({
      field: 'startTime',
      message: 'startTime is required',
      value: parsedData.startTime || ''
    });
  } else if (!VALIDATION_PATTERNS.time.test(parsedData.startTime.trim())) {
    errors.push({
      field: 'startTime',
      message: 'Please provide a valid time (HH:MM)',
      value: parsedData.startTime
    });
  }
  
  // Validate endTime
  if (!parsedData.endTime || (typeof parsedData.endTime === 'string' && parsedData.endTime.trim() === '')) {
    errors.push({
      field: 'endTime',
      message: 'endTime is required',
      value: parsedData.endTime || ''
    });
  } else if (!VALIDATION_PATTERNS.time.test(parsedData.endTime.trim())) {
    errors.push({
      field: 'endTime',
      message: 'Please provide a valid time (HH:MM)',
      value: parsedData.endTime
    });
  }
  
  // Validate fees
  if (!parsedData.fees || (parsedData.fees !== 'Free' && parsedData.fees !== 'Paid')) {
    errors.push({
      field: 'fees',
      message: 'fees is required',
      value: parsedData.fees || ''
    });
  }
  
  // Validate status
  if (!parsedData.status || !['upcoming', 'ongoing', 'past'].includes(parsedData.status)) {
    errors.push({
      field: 'status',
      message: 'status is required',
      value: parsedData.status || ''
    });
  }
  
  return errors;
};

// Validation middleware wrapper
export const validate = (validations) => {
  return async (req, res, next) => {
    // Parse JSON data from req.body.data first if it exists
    if (req.body && req.body.data && typeof req.body.data === 'string') {
      try {
        const parsedData = JSON.parse(req.body.data);
        
        // Check if this is an event route by checking the URL (handle both /events and /bck/events)
        const url = req.originalUrl || req.url || req.path || '';
        const isEventRoute = url.includes('/events') && (req.method === 'POST' || req.method === 'PUT');
        
        console.log('Validation middleware - URL:', url, 'Method:', req.method, 'IsEventRoute:', isEventRoute);
        console.log('Validation middleware - Parsed data:', JSON.stringify(parsedData, null, 2));
        
        // For event routes, use custom validation that works with nested JSON
        if (isEventRoute) {
          console.log('Using custom event validation');
          const errors = validateEventData(parsedData);
          console.log('Custom validation errors:', errors);
          
          if (errors.length > 0) {
            return res.status(400).json({
              success: false,
              message: 'Validation failed',
              errors: errors
            });
          }
          // Store parsed data for controller
          req.body.parsedData = parsedData;
          req.body = { ...req.body, ...parsedData };
          console.log('Custom validation passed, proceeding to controller');
          return next();
        }
        
        // For other validations, use express-validator with flattened data
        console.log('Using express-validator with flattened data');
        const flattenedData = flattenObject(parsedData);
        req.body = { ...req.body, ...flattenedData, ...parsedData };
      } catch (error) {
        console.error('Error parsing JSON data:', error);
        return res.status(400).json({
          success: false,
          message: 'Invalid JSON data format',
          error: error.message
        });
      }
    }
    
    // Run express-validator validations
    console.log('Running express-validator validations');
    await Promise.all(validations.map(validation => validation.run(req)));
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Express-validator errors:', errors.array());
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map(error => ({
          field: error.path,
          message: error.msg,
          value: error.value
        }))
      });
    }

    next();
  };
};

// Common validation rules
export const commonValidations = {
  // Multilingual text validation (supports both nested and flattened formats)
  multilingualText: (field, options = {}) => {
    const { minLength = 1, maxLength = 1000, required = true } = options;
    
    return [
      // Validate English field using flattened key
      body(`${field}.en`)
        .custom((value, { req }) => {
          // Try to get value from flattened structure first
          let actualValue = value;
          
          // Debug logging
          console.log(`Validating ${field}.en - value from body():`, value);
          console.log(`req.body['${field}.en']:`, req.body && req.body[`${field}.en`]);
          console.log(`req.body.${field}:`, req.body && req.body[field]);
          
          // If value is undefined, try to get from flattened key
          if (actualValue === undefined || actualValue === null) {
            actualValue = req.body && req.body[`${field}.en`];
          }
          
          // If still not found, try nested structure
          if ((actualValue === undefined || actualValue === null) && req.body && req.body[field]) {
            const fieldValue = req.body[field];
            if (typeof fieldValue === 'object' && fieldValue.en !== undefined) {
              actualValue = fieldValue.en;
            }
          }
          
          console.log(`Final actualValue for ${field}.en:`, actualValue);
          
          // Check for empty strings
          if (actualValue === '' || actualValue === null || actualValue === undefined) {
            actualValue = null;
          }
          
          if (required && !actualValue) {
            throw new Error(`${field} (English) is required`);
          }
          if (actualValue && typeof actualValue === 'string' && actualValue.length < minLength) {
            throw new Error(`${field} (English) must be at least ${minLength} characters`);
          }
          if (actualValue && typeof actualValue === 'string' && actualValue.length > maxLength) {
            throw new Error(`${field} (English) must be no more than ${maxLength} characters`);
          }
          return true;
        }),
      
      body(`${field}.per`)
        .optional()
        .custom((value, { req }) => {
          let actualValue = value;
          
          // Try flattened key first
          if (actualValue === undefined || actualValue === null) {
            actualValue = req.body && req.body[`${field}.per`];
          }
          
          // Try nested structure
          if ((actualValue === undefined || actualValue === null) && req.body && req.body[field]) {
            const fieldValue = req.body[field];
            if (typeof fieldValue === 'object' && fieldValue.per !== undefined) {
              actualValue = fieldValue.per;
            }
          }
          
          if (actualValue && typeof actualValue === 'string' && actualValue.length > maxLength) {
            throw new Error(`${field} (Persian) must be no more than ${maxLength} characters`);
          }
          return true;
        }),
      
      body(`${field}.ps`)
        .optional()
        .custom((value, { req }) => {
          let actualValue = value;
          
          // Try flattened key first
          if (actualValue === undefined || actualValue === null) {
            actualValue = req.body && req.body[`${field}.ps`];
          }
          
          // Try nested structure
          if ((actualValue === undefined || actualValue === null) && req.body && req.body[field]) {
            const fieldValue = req.body[field];
            if (typeof fieldValue === 'object' && fieldValue.ps !== undefined) {
              actualValue = fieldValue.ps;
            }
          }
          
          if (actualValue && typeof actualValue === 'string' && actualValue.length > maxLength) {
            throw new Error(`${field} (Pashto) must be no more than ${maxLength} characters`);
          }
          return true;
        })
    ];
  },

  // Email validation
  email: (field = 'email', required = true) => {
    const validation = body(field)
      .isEmail()
      .normalizeEmail()
      .withMessage('Please provide a valid email address');
    
    return required ? validation.notEmpty().withMessage('Email is required') : validation.optional();
  },

  // Phone validation
  phone: (field = 'phone', required = true) => {
    const validation = body(field)
      .trim()
      .matches(VALIDATION_PATTERNS.phone)
      .withMessage('Please provide a valid phone number');
    
    return required ? validation.notEmpty().withMessage('Phone number is required') : validation.optional();
  },

  // Name validation
  name: (field, required = true) => {
    const validation = body(field)
      .trim()
      .matches(VALIDATION_PATTERNS.name)
      .withMessage('Name can only contain letters and spaces')
      .isLength({ min: 2, max: 100 })
      .withMessage('Name must be between 2 and 100 characters');
    
    return required ? validation.notEmpty().withMessage(`${field} is required`) : validation.optional();
  },

  // Date validation
  date: (field, required = true) => {
    const validation = body(field)
      .custom((value, { req }) => {
        let actualValue = value;
        
        // If value is undefined, try to get from req.body
        if (actualValue === undefined || actualValue === null) {
          actualValue = req.body && req.body[field];
        }
        
        // Check if value is empty or undefined
        if (!actualValue || actualValue === '' || actualValue === null) {
          if (required) {
            throw new Error(`${field} is required`);
          }
          return true;
        }
        
        // Trim the value if it's a string
        if (typeof actualValue === 'string') {
          actualValue = actualValue.trim();
        }
        
        // Check date format
        if (!VALIDATION_PATTERNS.date.test(actualValue)) {
          throw new Error('Please provide a valid date (YYYY-MM-DD)');
        }
        
        // Validate that it's a real date
        const date = new Date(actualValue);
        if (isNaN(date.getTime())) {
          throw new Error('Invalid date format');
        }
        
        return true;
      });
    
    return validation;
  },

  // Time validation
  time: (field, required = true) => {
    const validation = body(field)
      .custom((value, { req }) => {
        let actualValue = value;
        
        // If value is undefined, try to get from req.body
        if (actualValue === undefined || actualValue === null) {
          actualValue = req.body && req.body[field];
        }
        
        // Check if value is empty or undefined
        if (!actualValue || actualValue === '' || actualValue === null) {
          if (required) {
            throw new Error(`${field} is required`);
          }
          return true;
        }
        
        // Trim the value if it's a string
        if (typeof actualValue === 'string') {
          actualValue = actualValue.trim();
        }
        
        // Check time format
        if (!VALIDATION_PATTERNS.time.test(actualValue)) {
          throw new Error('Please provide a valid time (HH:MM)');
        }
        
        return true;
      });
    
    return validation;
  },

  // URL validation
  url: (field, required = true) => {
    const validation = body(field)
      .trim()
      .matches(VALIDATION_PATTERNS.url)
      .withMessage('Please provide a valid URL');
    
    return required ? validation.notEmpty().withMessage(`${field} is required`) : validation.optional();
  },

  // Positive number validation
  positiveNumber: (field, required = true) => {
    const validation = body(field)
      .isInt({ min: 1 })
      .withMessage(`${field} must be a positive integer`);
    
    return required ? validation.notEmpty().withMessage(`${field} is required`) : validation.optional();
  },

  // Decimal validation
  decimal: (field, required = true) => {
    const validation = body(field)
      .isFloat({ min: 0 })
      .withMessage(`${field} must be a valid decimal number`);
    
    return required ? validation.notEmpty().withMessage(`${field} is required`) : validation.optional();
  },

  // Text validation
  text: (field, options = {}) => {
    const { minLength = 1, maxLength = 1000, required = true } = options;
    
    const validation = body(field)
      .trim()
      .isLength({ min: minLength, max: maxLength })
      .withMessage(`${field} must be between ${minLength} and ${maxLength} characters`);
    
    return required ? validation.notEmpty().withMessage(`${field} is required`) : validation.optional();
  },

  // Status validation
  status: (field, allowedValues, required = true) => {
    const validation = body(field)
      .custom((value, { req }) => {
        let actualValue = value;
        
        // If value is undefined, try to get from req.body
        if (actualValue === undefined || actualValue === null) {
          actualValue = req.body && req.body[field];
        }
        
        // Check if value is empty or undefined
        if (!actualValue || actualValue === '' || actualValue === null) {
          if (required) {
            throw new Error(`${field} is required`);
          }
          return true;
        }
        
        // Trim the value if it's a string
        if (typeof actualValue === 'string') {
          actualValue = actualValue.trim();
        }
        
        // Check if value is in allowed values
        if (!allowedValues.includes(actualValue)) {
          throw new Error(`${field} must be one of: ${allowedValues.join(', ')}`);
        }
        
        return true;
      });
    
    return validation;
  },

  // Boolean validation
  boolean: (field, required = true) => {
    const validation = body(field)
      .isBoolean()
      .withMessage(`${field} must be a boolean value`);
    
    return required ? validation.notEmpty().withMessage(`${field} is required`) : validation.optional();
  }
};

// Specific validation schemas for different entities
export const validationSchemas = {
  // Event validation
  event: [
    ...commonValidations.multilingualText('title', { minLength: 3, maxLength: 200 }),
    ...commonValidations.multilingualText('description', { minLength: 10, maxLength: 5000 }),
    ...commonValidations.multilingualText('location', { minLength: 2, maxLength: 200 }),
    ...commonValidations.multilingualText('organizeBy', { minLength: 2, maxLength: 200 }),
    ...commonValidations.multilingualText('targetAudience', { required: false, minLength: 2, maxLength: 100 }),
    commonValidations.date('eventDate'),
    commonValidations.time('startTime'),
    commonValidations.time('endTime'),
    commonValidations.status('fees', ['Free', 'Paid'], true),
    commonValidations.decimal('price', false),
    commonValidations.status('status', ['upcoming', 'ongoing', 'past'], true)
  ],

  // Team member validation
  teamMember: [
    ...commonValidations.multilingualText('name', { minLength: 2, maxLength: 100 }),
    ...commonValidations.multilingualText('position', { minLength: 2, maxLength: 100 }),
    ...commonValidations.multilingualText('department', { minLength: 2, maxLength: 100 }),
    ...commonValidations.multilingualText('bio', { required: false, minLength: 10, maxLength: 1000 }),
    commonValidations.email('email'),
    commonValidations.phone('phone'),
    commonValidations.positiveNumber('order'),
    commonValidations.boolean('featured', false),
    commonValidations.boolean('active', false)
  ],

  // About validation
  about: [
    commonValidations.text('orgName', { minLength: 3, maxLength: 200 }),
    commonValidations.text('orgType', { minLength: 3, maxLength: 100 }),
    commonValidations.name('currentPresident'),
    commonValidations.text('location', { minLength: 2, maxLength: 200 }),
    commonValidations.text('country', { minLength: 3, maxLength: 100 }),
    commonValidations.email('email'),
    commonValidations.phone('mobile'),
    commonValidations.text('presidentMessage', { required: false, minLength: 3, maxLength: 2000 }),
    commonValidations.text('description', { required: false, minLength: 3, maxLength: 2000 })
  ],

  // Gallery validation
  gallery: [
    ...commonValidations.multilingualText('title', { minLength: 3, maxLength: 200 }),
    ...commonValidations.multilingualText('description', { minLength: 10, maxLength: 2000 }),
    commonValidations.text('category', { minLength: 2, maxLength: 100 })
  ],

  // Article validation
  article: [
    ...commonValidations.multilingualText('title', { minLength: 3, maxLength: 300 }),
    ...commonValidations.multilingualText('content', { minLength: 50, maxLength: 10000 }),
    commonValidations.name('author'),
    commonValidations.text('category', { minLength: 2, maxLength: 100 }),
    commonValidations.text('tags', { required: false, minLength: 2, maxLength: 200 })
  ],

  // Exhibition validation
  exhibition: [
    ...commonValidations.multilingualText('title', { minLength: 3, maxLength: 200 }),
    ...commonValidations.multilingualText('description', { minLength: 10, maxLength: 5000 }),
    ...commonValidations.multilingualText('location', { minLength: 2, maxLength: 200 }),
    commonValidations.date('startDate'),
    commonValidations.date('endDate', false),
    commonValidations.status('status', ['upcoming', 'ongoing', 'past'], true)
  ],

  // Research validation
  research: [
    ...commonValidations.multilingualText('title', { minLength: 3, maxLength: 300 }),
    ...commonValidations.multilingualText('abstract', { minLength: 50, maxLength: 2000 }),
    ...commonValidations.multilingualText('content', { minLength: 100, maxLength: 10000 }),
    commonValidations.name('author'),
    commonValidations.text('category', { minLength: 2, maxLength: 100 }),
    commonValidations.url('publicationUrl', false),
    commonValidations.text('keywords', { required: false, minLength: 2, maxLength: 200 })
  ]
};

// Parameter validation
export const paramValidations = {
  // MongoDB ObjectId validation
  objectId: (paramName = 'id') => {
    return param(paramName)
      .isMongoId()
      .withMessage(`Invalid ${paramName} format`);
  },

  // Pagination validation
  pagination: [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100')
  ]
};

// File validation
export const fileValidations = {
  // Image file validation
  imageFile: (fieldName = 'image', maxSize = 5 * 1024 * 1024) => {
    return (req, res, next) => {
      if (req.file) {
        // Check file size
        if (req.file.size > maxSize) {
          return res.status(400).json({
            success: false,
            message: 'File too large. Maximum size is 5MB.'
          });
        }

        // Check file type
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        if (!allowedTypes.includes(req.file.mimetype)) {
          return res.status(400).json({
            success: false,
            message: 'Invalid file type. Only JPEG, PNG, and WebP images are allowed.'
          });
        }
      }
      next();
    };
  }
};

export default {
  validate,
  commonValidations,
  validationSchemas,
  paramValidations,
  fileValidations,
  VALIDATION_PATTERNS
};
