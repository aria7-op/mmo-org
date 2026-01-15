import Partner from '../models/partnerModel.js';
import { getImagePath, setCollectionName, handleUploadError, deleteImageFile } from '../middleware/imageUpload.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const makeAbsoluteUrl = (url) => {
  if (!url) return url;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const baseUrl = process.env.BACKEND_URL || 'https://backend.mmo.org.af';
  return url.startsWith('/') ? `${baseUrl}${url}` : `${baseUrl}/${url}`;
};

const mapStatusToEnum = (status) => {
  if (!status) return 'Published';
  const statusLower = String(status).toLowerCase();
  const map = { active: 'Published', published: 'Published', draft: 'Draft', archived: 'Archived' };
  if (['Draft','Published','Archived'].includes(status)) return status;
  return map[statusLower] || 'Published';
};

const transform = (item) => {
  const obj = item.toObject ? item.toObject({ virtuals: true }) : item;
  if (obj.logo && obj.logo.url) obj.logo.url = makeAbsoluteUrl(obj.logo.url);
  obj.status = mapStatusToEnum(obj.status);
  return obj;
};

export const getPartners = async (req, res) => {
  try {
    const partners = await Partner.find().sort({ order: 1, createdAt: -1 });
    res.status(200).json({ success: true, data: partners.map(transform) });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to fetch partners' });
  }
};

export const getPartner = async (req, res) => {
  try {
    const item = await Partner.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Partner not found' });
    res.status(200).json({ success: true, data: transform(item) });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to fetch partner' });
  }
};

export const createPartner = async (req, res) => {
  try {
    const data = JSON.parse(req.body.data || '{}');
    if (req.file) {
      data.logo = {
        url: getImagePath('partners', req.file.filename),
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
      };
    }
    data.status = mapStatusToEnum(data.status || req.body.status);
    const item = new Partner(data);
    await item.save();
    res.status(201).json({ success: true, data: transform(item) });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to create partner', error: e.message });
  }
};

export const updatePartner = async (req, res) => {
  try {
    const data = JSON.parse(req.body.data || '{}');
    if (req.file) {
      const existing = await Partner.findById(req.params.id);
      if (existing?.logo?.url) deleteImageFile(existing.logo.url);
      data.logo = {
        url: getImagePath('partners', req.file.filename),
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
      };
    }
    if (data.status) data.status = mapStatusToEnum(data.status);
    const item = await Partner.findByIdAndUpdate(req.params.id, data, { new: true });
    if (!item) return res.status(404).json({ success: false, message: 'Partner not found' });
    res.status(200).json({ success: true, data: transform(item) });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to update partner', error: e.message });
  }
};

export const deletePartner = async (req, res) => {
  try {
    const item = await Partner.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Partner not found' });
    if (item.logo?.url) deleteImageFile(item.logo.url);
    await Partner.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Partner deleted' });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to delete partner' });
  }
};

const createUpload = () => {
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      const dir = path.join(process.cwd(), 'includes', 'images', 'partners', new Date().getFullYear().toString(), String(new Date().getMonth() + 1).padStart(2, '0'));
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `${Date.now()}_${Math.random().toString(36).substring(2,10)}${ext}`);
    }
  });
  return multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });
};

export const uploadPartnerLogo = [ setCollectionName('partners'), createUpload().single('logo') ];
export const handlePartnerUploadError = handleUploadError;
