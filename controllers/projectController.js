import Project from '../models/projectModel.js';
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
  if (obj.coverImage?.url) obj.coverImage.url = makeAbsoluteUrl(obj.coverImage.url);
  if (obj.gallery && Array.isArray(obj.gallery)) {
    obj.gallery = obj.gallery.map(img => ({ ...img, url: makeAbsoluteUrl(img.url) }));
  }
  obj.status = mapStatusToEnum(obj.status);
  return obj;
};

export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find().sort({ order: 1, startDate: -1, createdAt: -1 });
    res.status(200).json({ success: true, data: projects.map(transform) });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch projects' });
  }
};

export const getProject = async (req, res) => {
  try {
    const item = await Project.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Project not found' });
    res.status(200).json({ success: true, data: transform(item) });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch project' });
  }
};

export const createProject = async (req, res) => {
  try {
    const data = JSON.parse(req.body.data || '{}');
    if (req.files?.coverImage?.[0]) {
      const f = req.files.coverImage[0];
      data.coverImage = { url: getImagePath('projects', f.filename), filename: f.filename, originalName: f.originalname, size: f.size, mimetype: f.mimetype };
    }
    if (req.files?.gallery) {
      data.gallery = req.files.gallery.map(f => ({ url: getImagePath('projects', f.filename), filename: f.filename, originalName: f.originalname, size: f.size, mimetype: f.mimetype }));
    }
    data.status = mapStatusToEnum(data.status || req.body.status);
    const item = new Project(data);
    await item.save();
    res.status(201).json({ success: true, data: transform(item) });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to create project', error: e.message });
  }
};

export const updateProject = async (req, res) => {
  try {
    const data = JSON.parse(req.body.data || '{}');
    const existing = await Project.findById(req.params.id);
    if (req.files?.coverImage?.[0]) {
      if (existing?.coverImage?.url) deleteImageFile(existing.coverImage.url);
      const f = req.files.coverImage[0];
      data.coverImage = { url: getImagePath('projects', f.filename), filename: f.filename, originalName: f.originalname, size: f.size, mimetype: f.mimetype };
    }
    if (req.files?.gallery) {
      // Optionally clear old gallery files (skipped for safety)
      data.gallery = req.files.gallery.map(f => ({ url: getImagePath('projects', f.filename), filename: f.filename, originalName: f.originalname, size: f.size, mimetype: f.mimetype }));
    }
    if (data.status) data.status = mapStatusToEnum(data.status);
    const item = await Project.findByIdAndUpdate(req.params.id, data, { new: true });
    if (!item) return res.status(404).json({ success: false, message: 'Project not found' });
    res.status(200).json({ success: true, data: transform(item) });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to update project', error: e.message });
  }
};

export const deleteProject = async (req, res) => {
  try {
    const item = await Project.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Project not found' });
    if (item.coverImage?.url) deleteImageFile(item.coverImage.url);
    // Not deleting gallery files to avoid heavy IO; can be added if required
    await Project.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Project deleted' });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to delete project' });
  }
};

const createUpload = () => {
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      const dir = path.join(process.cwd(), 'includes', 'images', 'projects', new Date().getFullYear().toString(), String(new Date().getMonth() + 1).padStart(2, '0'));
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `${Date.now()}_${Math.random().toString(36).substring(2,10)}${ext}`);
    }
  });
  return multer({ storage, limits: { fileSize: 20 * 1024 * 1024 } });
};

export const uploadProjectImages = [
  setCollectionName('projects'),
  createUpload().fields([
    { name: 'coverImage', maxCount: 1 },
    { name: 'gallery', maxCount: 10 },
  ])
];
export const handleProjectUploadError = handleUploadError;
