import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure the includes/audios directory exists
const baseAudiosDir = path.join(__dirname, '..', 'includes', 'audios');
if (!fs.existsSync(baseAudiosDir)) {
  fs.mkdirSync(baseAudiosDir, { recursive: true });
}

const createAudioDirectory = (collectionName) => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');

  const collectionDir = path.join(baseAudiosDir, collectionName);
  const yearDir = path.join(collectionDir, year.toString());
  const monthDir = path.join(yearDir, month);

  [collectionDir, yearDir, monthDir].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  });

  return monthDir;
};

const generateUniqueFilename = (originalname) => {
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(2, 15);
  const ext = path.extname(originalname);
  const nameWithoutExt = path.basename(originalname, ext);
  const sanitizedName = nameWithoutExt.replace(/[^a-zA-Z0-9]/g, '_');
  return `${sanitizedName}_${timestamp}_${randomString}${ext}`;
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    try {
      const collectionName = req.collectionName || 'general';
      const uploadDir = createAudioDirectory(collectionName);
      cb(null, uploadDir);
    } catch (e) { cb(e); }
  },
  filename: (req, file, cb) => {
    try { cb(null, generateUniqueFilename(file.originalname)); } catch (e) { cb(e); }
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /mp3|mpeg|wav|ogg|m4a|aac/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase().replace('.', ''));
  const mimetype = allowedTypes.test(file.mimetype);
  if (mimetype || extname) return cb(null, true);
  return cb(new Error('Only audio files (mp3, wav, ogg, m4a, aac) are allowed!'));
};

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024, files: 2 }, // up to 100MB
  fileFilter
});

export const setCollectionName = (collectionName) => (req, _res, next) => { req.collectionName = collectionName; next(); };

export const uploadAudioSingle = (fieldName, collectionName) => [ setCollectionName(collectionName), upload.single(fieldName) ];
export const uploadAudioFields = (fields, collectionName) => [ setCollectionName(collectionName), upload.fields(fields) ];

export const handleAudioUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ success: false, message: 'Audio too large. Max 100MB.' });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({ success: false, message: 'Too many files uploaded.' });
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({ success: false, message: 'Unexpected file field.' });
    }
  }
  if (error?.message?.includes('Only audio files')) {
    return res.status(400).json({ success: false, message: error.message });
  }
  if (error?.message?.includes('Unexpected end of form')) {
    return res.status(400).json({ success: false, message: 'Invalid form data. Please ensure the audio file is properly uploaded.' });
  }
  if (error?.message?.includes('Unexpected field')) {
    return res.status(400).json({ success: false, message: 'Unexpected field in form data.' });
  }
  next(error);
};

export const getAudioPath = (collectionName, filename) => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `/includes/audios/${collectionName}/${year}/${month}/${filename}`;
};

export default upload;

