import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure the includes/images directory exists
const baseImagesDir = path.join(__dirname, '..', 'includes', 'images');
if (!fs.existsSync(baseImagesDir)) {
  fs.mkdirSync(baseImagesDir, { recursive: true });
}

// Function to create directory structure: includes/images/{collection}/{year}/{month}
const createImageDirectory = (collectionName) => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  
  const collectionDir = path.join(baseImagesDir, collectionName);
  const yearDir = path.join(collectionDir, year.toString());
  const monthDir = path.join(yearDir, month);
  
  // Create directories if they don't exist
  [collectionDir, yearDir, monthDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
  
  return monthDir;
};

// Function to create directory structure for audios: includes/audios/{collection}/{year}/{month}
const createAudioDirectoryForField = (collectionName) => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');

  // Use process.cwd() so it aligns with static serving in app.js
  const baseAudiosDir = path.join(process.cwd(), 'includes', 'audios');
  const collectionDir = path.join(baseAudiosDir, collectionName);
  const yearDir = path.join(collectionDir, year.toString());
  const monthDir = path.join(yearDir, month);

  [baseAudiosDir, collectionDir, yearDir, monthDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });

  return monthDir;
};

// Function to create directory structure for documents: includes/documents/{collection}/{year}/{month}
const createDocumentDirectory = (collectionName) => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  
  // Use process.cwd() so it aligns with static serving in app.js
  const baseDocumentsDir = path.join(process.cwd(), 'includes', 'documents');
  const collectionDir = path.join(baseDocumentsDir, collectionName);
  const yearDir = path.join(collectionDir, year.toString());
  const monthDir = path.join(yearDir, month);
  
  // Create directories if they don't exist
  [baseDocumentsDir, collectionDir, yearDir, monthDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
  
  return monthDir;
};

// Function to generate unique filename
const generateUniqueFilename = (originalname) => {
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(2, 15);
  const ext = path.extname(originalname);
  const nameWithoutExt = path.basename(originalname, ext);
  const sanitizedName = nameWithoutExt.replace(/[^a-zA-Z0-9]/g, '_');
  
  return `${sanitizedName}_${timestamp}_${randomString}${ext}`;
};

// Multer storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    try {
      // Get collection name from the request (we'll set this in each controller)
      const collectionName = req.collectionName || 'general';

      // If uploading an audio file via this permissive uploader, store under includes/audios
      const uploadDir = file.fieldname === 'audio'
        ? createAudioDirectoryForField(collectionName)
        : createImageDirectory(collectionName);
      cb(null, uploadDir);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    try {
      const uniqueFilename = generateUniqueFilename(file.originalname);
      // Store the actual path where the file will be saved
      const collectionName = req.collectionName || 'general';
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const actualPath = `/includes/images/${collectionName}/${year}/${month}/${uniqueFilename}`;
      
      // Store the actual path in the file object for later use
      file.actualPath = actualPath;
      
      cb(null, uniqueFilename);
    } catch (error) {
      cb(error);
    }
  }
});

// File filter to allow documents (PDF, DOC, DOCX, etc.)
const documentFileFilter = (req, file, cb) => {
  const lowerExt = path.extname(file.originalname).toLowerCase().replace('.', '');
  const mime = (file.mimetype || '').toLowerCase();

  console.log(`📄 documentFileFilter CALLED - File: ${file.originalname}, Extension: .${lowerExt}, MIME: ${mime}, Fieldname: ${file.fieldname}, Path: ${req.path}`);

  // SECURITY: Block dangerous extensions
  const dangerousExtensions = /\.(php|php3|php4|php5|phtml|exe|bat|sh|cmd|com|scr|vbs|js|jar|war|jsp|asp|aspx|py|pl|rb|rbw|cgi)$/i;
  if (dangerousExtensions.test(file.originalname)) {
    return cb(new Error('Dangerous file type detected. Only document files are allowed!'));
  }
  
  // SECURITY: Block double extensions (e.g., document.pdf.php)
  const parts = file.originalname.split('.');
  if (parts.length > 2) {
    const lastExt = parts[parts.length - 1].toLowerCase();
    const secondLastExt = parts[parts.length - 2].toLowerCase();
    if (dangerousExtensions.test('.' + lastExt) || dangerousExtensions.test('.' + secondLastExt)) {
      return cb(new Error('Double extension attack detected. File rejected!'));
    }
  }
  
  // SECURITY: Block null bytes in filename
  if (file.originalname.includes('\0') || file.originalname.includes('%00')) {
    return cb(new Error('Null byte injection detected. File rejected!'));
  }

  // Allowed document types
  const allowedDocuments = /pdf|doc|docx|xls|xlsx|ppt|pptx|txt|rtf|odt|ods|odp/;
  const allowedMimeTypes = /^(application\/(pdf|msword|vnd\.openxmlformats-officedocument\.wordprocessingml\.document|vnd\.ms-excel|vnd\.openxmlformats-officedocument\.spreadsheetml\.sheet|vnd\.ms-powerpoint|vnd\.openxmlformats-officedocument\.presentationml\.presentation|rtf|vnd\.oasis\.opendocument\.(text|spreadsheet|presentation))|text\/(plain|rtf))$/;

  const extname = allowedDocuments.test(lowerExt);
  const mimetype = allowedMimeTypes.test(mime);

  // SECURITY: Both extension and MIME type must be valid (or at least one must match)
  // Some browsers may send incorrect MIME types, so we're more lenient with extension matching
  if (extname && (mimetype || mime === 'application/octet-stream' || !mime)) {
    console.log(`✅ Document file accepted by documentFileFilter: ${file.originalname}`);
    return cb(null, true);
  } else if (mimetype && allowedDocuments.test(lowerExt)) {
    console.log(`✅ Document file accepted by documentFileFilter (by MIME): ${file.originalname}`);
    return cb(null, true);
  } else {
    console.error(`❌ Document file rejected by documentFileFilter - Extension: .${lowerExt}, MIME: ${mime}`);
    cb(new Error('Only document files (PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT, RTF, ODT, ODS, ODP) are allowed! Both file extension and MIME type must match.'));
  }
};

// File filter to allow images, videos, and audio based on fieldname/mimetype/extension
const fileFilter = (req, file, cb) => {
  const lowerExt = path.extname(file.originalname).toLowerCase().replace('.', '');
  const mime = (file.mimetype || '').toLowerCase();

  console.log(`🖼️  image fileFilter CALLED - File: ${file.originalname}, Extension: .${lowerExt}, MIME: ${mime}, Fieldname: ${file.fieldname}, Path: ${req.path}`);

  // If the field is explicitly 'file' and it's a document type, allow it (policies upload)
  // Some clients send PDFs with fieldname 'file' and the policies route expects document uploads.
  // Allowing here avoids rejecting valid policy document uploads while keeping image checks for other fields.
  const isDocumentExt = /pdf|doc|docx|xls|xlsx|ppt|pptx|txt|rtf|odt|ods|odp/i.test(lowerExt);
  const isDocumentMime = /^(application\/(pdf|msword|vnd\.openxmlformats|rtf|vnd\.oasis\.opendocument)|text\/(plain|rtf))$/i.test(mime);
  if ((isDocumentExt || isDocumentMime) && file.fieldname === 'file') {
    // Silent accept for document uploads sent as field 'file' (policies).
    return cb(null, true);
  }

  // If the field is explicitly 'audio', accept regardless of mimetype/extension
  // This handles cases where browsers send application/octet-stream
  if (file.fieldname === 'audio') {
    return cb(null, true);
  }

  // Treat as video if field is 'video' OR mimetype/extension clearly indicates video
  const isVideoByField = file.fieldname === 'video';
  const isVideoByMime = mime.startsWith('video/');
  const isVideoByExt = /(mp4|webm|ogg|mov|mkv)$/i.test(lowerExt);

  if (isVideoByField || isVideoByMime || isVideoByExt) {
    const allowedVideo = /(mp4|webm|ogg|mov|quicktime|x-matroska)/;
    const extOk = allowedVideo.test(lowerExt) || allowedVideo.test(mime);
    if (extOk) {
      return cb(null, true);
    }
    return cb(new Error('Only video files (mp4, webm, ogg, mov, mkv) are allowed!'));
  }

  // Treat as audio if field is 'audio' OR mimetype/extension clearly indicates audio
  const isAudioByField = file.fieldname === 'audio';
  const isAudioByMime = mime.startsWith('audio/');
  const isAudioByExt = /(mp3|mpeg|mpga|wav|ogg|oga|m4a|aac|flac)$/i.test(lowerExt);

  if (isAudioByField || isAudioByMime || isAudioByExt) {
    const allowedAudio = /(mp3|mpeg|mpga|wav|ogg|oga|m4a|aac|flac)/;
    const extOk = allowedAudio.test(lowerExt) || allowedAudio.test(mime);
    if (extOk) {
      return cb(null, true);
    }
    return cb(new Error('Only audio files (mp3, wav, ogg, m4a, aac) are allowed!'));
  }

  // Otherwise, enforce image types
  // SECURITY: Strict validation - both extension and MIME type must match
  const allowedImages = /jpeg|jpg|png|gif|webp|svg/;
  const allowedMimeTypes = /^image\/(jpeg|jpg|png|gif|webp|svg\+xml)$/;
  
  // SECURITY: Block dangerous extensions
  const dangerousExtensions = /\.(php|php3|php4|php5|phtml|exe|bat|sh|cmd|com|scr|vbs|js|jar|war|jsp|asp|aspx|py|pl|rb|rbw|cgi)$/i;
  if (dangerousExtensions.test(file.originalname)) {
    return cb(new Error('Dangerous file type detected. Only image files are allowed!'));
  }
  
  // SECURITY: Block double extensions (e.g., image.jpg.php)
  const parts = file.originalname.split('.');
  if (parts.length > 2) {
    const lastExt = parts[parts.length - 1].toLowerCase();
    const secondLastExt = parts[parts.length - 2].toLowerCase();
    if (dangerousExtensions.test('.' + lastExt) || dangerousExtensions.test('.' + secondLastExt)) {
      return cb(new Error('Double extension attack detected. File rejected!'));
    }
  }
  
  // SECURITY: Block null bytes in filename
  if (file.originalname.includes('\0') || file.originalname.includes('%00')) {
    return cb(new Error('Null byte injection detected. File rejected!'));
  }
  
  const extname = allowedImages.test(lowerExt);
  const mimetype = allowedMimeTypes.test(mime);

  // SECURITY: Both extension and MIME type must be valid
  // But be more lenient: accept if extension OR MIME type matches (some browsers send wrong MIME types)
  if (mimetype && extname) {
    // Additional security: For SVG files, be extra careful (can contain scripts)
    if (lowerExt === 'svg' || mime.includes('svg')) {
      // SVG files are allowed but should be validated on the server side
      // Consider scanning SVG content for malicious scripts
      console.warn('⚠️  SVG file upload detected - ensure content validation');
    }
    return cb(null, true);
  } else if (extname && (mimetype || mime === 'application/octet-stream' || !mime)) {
    // Accept if extension matches and MIME type is missing/wrong (common with some uploads)
    console.warn(`⚠️  Image file with extension .${lowerExt} but MIME type "${mime}" - accepting based on extension`);
    return cb(null, true);
  } else if (mimetype && allowedImages.test(lowerExt)) {
    // Accept if MIME type matches and extension is valid
    return cb(null, true);
  } else {
    console.error(`❌ File rejected - Extension: .${lowerExt}, MIME: ${mime}, Fieldname: ${file.fieldname}`);
    cb(new Error('Only image files (JPEG, JPG, PNG, GIF, WebP, SVG) are allowed! Both file extension and MIME type must match.'));
  }
};

// Multer configuration for images/videos/audio
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 100 * 1024 * 1024, // increase to 100MB for video
    files: 5 // Maximum 5 files per request
  },
  fileFilter: fileFilter
});

// Multer storage configuration for documents
const documentStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    try {
      const collectionName = req.collectionName || 'general';
      const uploadDir = createDocumentDirectory(collectionName);
      cb(null, uploadDir);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    try {
      const uniqueFilename = generateUniqueFilename(file.originalname);
      // Store the actual path where the file will be saved
      const collectionName = req.collectionName || 'general';
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const actualPath = `/includes/documents/${collectionName}/${year}/${month}/${uniqueFilename}`;
      
      // Store the actual path in the file object for later use
      file.actualPath = actualPath;
      
      cb(null, uniqueFilename);
    } catch (error) {
      cb(error);
    }
  }
});

// Multer configuration for documents
const documentUpload = multer({
  storage: documentStorage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB for documents
    files: 1 // Maximum 1 file per request for documents
  },
  fileFilter: documentFileFilter
});

// Middleware to set collection name
export const setCollectionName = (collectionName) => {
  return (req, res, next) => {
    req.collectionName = collectionName;
    next();
  };
};

// Single image upload middleware
export const uploadSingle = (fieldName, collectionName) => {
  return [
    setCollectionName(collectionName),
    upload.single(fieldName)
  ];
};

export const optionalUploadSingle = (fieldName, collectionName) => {
  const singleUpload = upload.single(fieldName);
  return [
    setCollectionName(collectionName),
    (req, res, next) => {
      const contentType = (req.headers['content-type'] || '').toLowerCase();
      const contentLength = req.headers['content-length'];
      // Only attempt to parse when truly multipart with a boundary and non-empty body
      const isMultipart = contentType.includes('multipart/form-data');
      const hasBoundary = contentType.includes('boundary=');
      const isEmptyBody = contentLength === '0' || contentLength === 0;
      if (!isMultipart || !hasBoundary || isEmptyBody) {
        return next();
      }

      singleUpload(req, res, (err) => {
        if (err) return next(err);
        try {
          if (req.file) {
            if (!req._uploadedFiles) req._uploadedFiles = {};
            req._uploadedFiles[fieldName] = req.file;
          }
        } catch {}
        next();
      });
    }
  ];
};

// Single document upload middleware (required)
export const uploadDocument = (fieldName, collectionName) => {
  console.log(`📋 uploadDocument middleware created for field: ${fieldName}, collection: ${collectionName}`);
  
  const docUpload = multer({
    storage: documentStorage,
    limits: {
      fileSize: 50 * 1024 * 1024,
      files: 1
    },
    fileFilter: documentFileFilter
  });
  
  return [
    setCollectionName(collectionName),
    (req, res, next) => {
      console.log(`📋 uploadDocument middleware executing for path: ${req.path}, originalUrl: ${req.originalUrl}, method: ${req.method}`);
      next();
    },
    docUpload.single(fieldName)
  ];
};

// Single document upload middleware (optional — skips when not multipart)
export const optionalUploadDocument = (fieldName, collectionName) => {
  const docUpload = multer({
    storage: documentStorage,
    limits: {
      fileSize: 50 * 1024 * 1024,
      files: 1
    },
    fileFilter: documentFileFilter
  });
  
  const singleUpload = docUpload.single(fieldName);
  return [
    setCollectionName(collectionName),
    (req, res, next) => {
      const contentType = (req.headers['content-type'] || '').toLowerCase();
      const contentLength = req.headers['content-length'];
      const isMultipart = contentType.includes('multipart/form-data');
      const hasBoundary = contentType.includes('boundary=');
      const isEmptyBody = contentLength === '0' || contentLength === 0;
      if (!isMultipart || !hasBoundary || isEmptyBody) {
        return next();
      }
      singleUpload(req, res, (err) => {
        if (err) return next(err);
        try {
          if (req.file) {
            if (!req._uploadedFiles) req._uploadedFiles = {};
            req._uploadedFiles[fieldName] = req.file;
          }
        } catch {}
        next();
      });
    }
  ];
};

// Multiple images upload middleware
export const uploadMultiple = (fieldName, collectionName, maxCount = 5) => {
  return [
    setCollectionName(collectionName),
    upload.array(fieldName, maxCount)
  ];
};

// Mixed upload middleware (multiple fields)
export const uploadFields = (fields, collectionName, allowOtherFields = false) => {
  if (allowOtherFields) {
    // Create a more permissive multer instance that allows other fields
    const permissiveUpload = multer({
      storage: storage,
      limits: {
        fileSize: 100 * 1024 * 1024, // up to 100MB
        files: 5
      },
      fileFilter
    });
    
    return [
      setCollectionName(collectionName),
      permissiveUpload.fields([
        ...fields,
        { name: 'audio', maxCount: 1 },
        { name: 'video', maxCount: 1 }
      ])
    ];
  }
  
  return [
    setCollectionName(collectionName),
    upload.fields(fields)
  ];
};

// Optional mixed upload middleware that skips when not multipart with boundary
export const optionalUploadFields = (fields, collectionName, allowOtherFields = false) => {
  const uploader = multer({ storage, limits: { fileSize: 100 * 1024 * 1024, files: 5 }, fileFilter });
  const handler = allowOtherFields ? uploader.any() : uploader.fields(fields);
  return [
    setCollectionName(collectionName),
    (req, res, next) => {
      const contentType = (req.headers['content-type'] || '').toLowerCase();
      const contentLength = req.headers['content-length'];
      const isMultipart = contentType.includes('multipart/form-data');
      const hasBoundary = contentType.includes('boundary=');
      const isEmptyBody = contentLength === '0' || contentLength === 0;
      if (!isMultipart || !hasBoundary || isEmptyBody) {
        return next();
      }
      handler(req, res, (err) => {
        if (err) return next(err);
        try {
          if (allowOtherFields && Array.isArray(req.files)) {
            const map = {};
            for (const f of req.files) {
              if (!map[f.fieldname]) map[f.fieldname] = [];
              map[f.fieldname].push(f);
            }
            req.files = map;
          }
        } catch {}
        next();
      });
    }
  ];
};

// Error handling middleware
export const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large.'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files. Maximum is 5 files per request.'
      });
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: 'Unexpected field name for file upload.'
      });
    }
  }
  
  if (error.message.includes('Only')) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
  
  next(error);
};

// Utility function to get relative image path
export const getImagePath = (collectionName, filename) => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  
  return `/includes/images/${collectionName}/${year}/${month}/${filename}`;
};

// Utility function to get relative document path
export const getDocumentPath = (collectionName, filename) => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  
  return `/includes/documents/${collectionName}/${year}/${month}/${filename}`;
};

// Utility function to get the actual file path where the file was saved
export const getActualImagePath = (collectionName, filename) => {
  // Try to find the file in the expected directory structure
  const baseDir = path.join(process.cwd(), 'includes', 'images', collectionName);
  
  if (fs.existsSync(baseDir)) {
    // Look through all year directories
    const yearDirs = fs.readdirSync(baseDir).filter(item => 
      fs.statSync(path.join(baseDir, item)).isDirectory() && /^\d{4}$/.test(item)
    );
    
    for (const year of yearDirs) {
      const yearDir = path.join(baseDir, year);
      const monthDirs = fs.readdirSync(yearDir).filter(item => 
        fs.statSync(path.join(yearDir, item)).isDirectory() && /^\d{2}$/.test(item)
      );
      
      for (const month of monthDirs) {
        const monthDir = path.join(yearDir, month);
        const filePath = path.join(monthDir, filename);
        
        if (fs.existsSync(filePath)) {
          return `/includes/images/${collectionName}/${year}/${month}/${filename}`;
        }
      }
    }
  }
  
  // If file not found, return the default path
  return getImagePath(collectionName, filename);
};

// Utility function to delete image file
export const deleteImageFile = (imagePath) => {
  try {
    if (imagePath && imagePath.startsWith('/includes/images/')) {
      const fullPath = path.join(process.cwd(), imagePath);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
        return true;
      }
    }
    return false;
  } catch (error) {
    console.error('Error deleting image file:', error);
    return false;
  }
};

export default upload;
// Combined upload middleware for audio tours (handles both image and audio files)
// Combined upload middleware for program media (image, icon, document)
export const uploadProgramMedia = (collectionName = 'programs') => {
  const mixedStorage = multer.diskStorage({
    destination: (req, file, cb) => {
      try {
        const collection = req.collectionName || collectionName;
        const lowerExt = path.extname(file.originalname).toLowerCase().replace('.', '');
        const mime = (file.mimetype || '').toLowerCase();
        const isDoc = file.fieldname === 'file' || file.fieldname === 'document' || /pdf|doc|docx|xls|xlsx|ppt|pptx|txt|rtf|odt|ods|odp/i.test(lowerExt) || /application\//.test(mime) || mime.startsWith('text/');
        const uploadDir = isDoc ? createDocumentDirectory(collection) : createImageDirectory(collection);
        cb(null, uploadDir);
      } catch (e) {
        cb(e);
      }
    },
    filename: (req, file, cb) => {
      try {
        cb(null, generateUniqueFilename(file.originalname));
      } catch (e) {
        cb(e);
      }
    }
  });

  const mixedFileFilter = (req, file, cb) => {
    // Permit both images and documents using existing filters
    if (file.fieldname === 'file' || file.fieldname === 'document') {
      return documentFileFilter(req, file, cb);
    }
    return fileFilter(req, file, cb);
  };

  const mixedUpload = multer({
    storage: mixedStorage,
    limits: { fileSize: 100 * 1024 * 1024, files: 10 },
    fileFilter: mixedFileFilter
  });

  return [
    setCollectionName(collectionName),
    // Use .any() to avoid LIMIT_UNEXPECTED_FILE for unknown field names
    mixedUpload.any(),
    // Normalize req.files from array to an object keyed by fieldname and support legacy names
    (req, _res, next) => {
      try {
        if (Array.isArray(req.files)) {
          const map = {};
          for (const f of req.files) {
            if (!map[f.fieldname]) map[f.fieldname] = [];
            map[f.fieldname].push(f);
          }
          req.files = map;
        }
        // Alias legacy names to expected ones
        if (req.files?.heroImage && !req.files.image) req.files.image = req.files.heroImage;
        if (req.files?.document && !req.files.file) req.files.file = req.files.document;
      } catch {}
      next();
    }
  ];
};

export const uploadAudioTourMedia = (collectionName = 'audio_tours') => {
  // Create a combined multer instance that accepts both images and audio
  const combinedStorage = multer.diskStorage({
    destination: (req, file, cb) => {
      try {
        const collection = req.collectionName || collectionName;
        let uploadDir;
        
        // Route to appropriate directory based on file type
        if (file.mimetype.startsWith('audio/')) {
          // Audio files go to audios directory
          const now = new Date();
          const year = now.getFullYear();
          const month = String(now.getMonth() + 1).padStart(2, '0');
          const baseAudiosDir = path.join(process.cwd(), 'includes', 'audios');
          const collectionDir = path.join(baseAudiosDir, collection);
          const yearDir = path.join(collectionDir, year.toString());
          uploadDir = path.join(yearDir, month);
          [baseAudiosDir, collectionDir, yearDir, uploadDir].forEach(dir => {
            if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
          });
        } else {
          // Image files go to images directory
          uploadDir = createImageDirectory(collection);
        }
        
        cb(null, uploadDir);
      } catch (e) {
        cb(e);
      }
    },
    filename: (req, file, cb) => {
      try {
        cb(null, generateUniqueFilename(file.originalname));
      } catch (e) {
        cb(e);
      }
    }
  });

  const combinedFileFilter = (req, file, cb) => {
    // Allow both images and audio
    const imageTypes = /jpeg|jpg|png|gif|webp/;
    const audioTypes = /mp3|mpeg|wav|ogg|m4a|aac/;
    const ext = path.extname(file.originalname).toLowerCase();
    const extname = imageTypes.test(ext.replace('.', '')) || audioTypes.test(ext.replace('.', ''));
    const mimetype = file.mimetype.startsWith('image/') || file.mimetype.startsWith('audio/');
    
    if (mimetype || extname) {
      return cb(null, true);
    }
    return cb(new Error('Only image files (jpeg, jpg, png, gif, webp) and audio files (mp3, wav, ogg, m4a, aac) are allowed!'));
  };

  const combinedUpload = multer({
    storage: combinedStorage,
    limits: { 
      fileSize: 100 * 1024 * 1024, // 100MB max
      files: 2 
    },
    fileFilter: combinedFileFilter
  });

  return [
    setCollectionName(collectionName),
    combinedUpload.fields([
      { name: 'thumbnail', maxCount: 1 },
      { name: 'audio', maxCount: 1 }
    ])
  ];
};
