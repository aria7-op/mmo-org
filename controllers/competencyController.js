import Competency from '../models/competencyModel.js';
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
    const statusMap = { 'active': 'Published', 'published': 'Published', 'draft': 'Draft', 'archived': 'Archived' };
    if (['Draft', 'Published', 'Archived'].includes(status)) return status;
    return statusMap[statusLower] || 'Published';
};

const transformCompetencyImage = (competency) => {
    if (!competency) return competency;
    const transformed = competency.toObject ? competency.toObject({ virtuals: true }) : competency;
    if (transformed.image && transformed.image.url) {
        transformed.image.url = makeAbsoluteUrl(transformed.image.url);
    }
    transformed.status = mapStatusToEnum(transformed.status);
    return transformed;
};

export const getCompetencies = async (req, res) => {
    try {
        const competencies = await Competency.find().sort({ order: 1, createdAt: -1 });
        const transformed = competencies.map(transformCompetencyImage);
        res.status(200).json({ success: true, data: transformed });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch competencies' });
    }
};

export const getCompetency = async (req, res) => {
    try {
        const competency = await Competency.findById(req.params.id);
        if (!competency) return res.status(404).json({ success: false, message: 'Competency not found' });
        res.status(200).json({ success: true, data: transformCompetencyImage(competency) });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch competency' });
    }
};

export const createCompetency = async (req, res) => {
    try {
        const data = JSON.parse(req.body.data || '{}');
        if (req.file) {
            data.image = {
                url: getImagePath('competencies', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }
        data.status = mapStatusToEnum(data.status || req.body.status);
        const competency = new Competency(data);
        await competency.save();
        res.status(201).json({ success: true, data: transformCompetencyImage(competency) });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to create competency', error: error.message });
    }
};

export const updateCompetency = async (req, res) => {
    try {
        const data = JSON.parse(req.body.data || '{}');
        if (req.file) {
            const existing = await Competency.findById(req.params.id);
            if (existing && existing.image && existing.image.url) {
                deleteImageFile(existing.image.url);
            }
            data.image = {
                url: getImagePath('competencies', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }
        if (data.status) data.status = mapStatusToEnum(data.status);
        const competency = await Competency.findByIdAndUpdate(req.params.id, data, { new: true });
        if (!competency) return res.status(404).json({ success: false, message: 'Competency not found' });
        res.status(200).json({ success: true, data: transformCompetencyImage(competency) });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update competency', error: error.message });
    }
};

export const deleteCompetency = async (req, res) => {
    try {
        const competency = await Competency.findById(req.params.id);
        if (!competency) return res.status(404).json({ success: false, message: 'Competency not found' });
        if (competency.image && competency.image.url) {
            deleteImageFile(competency.image.url);
        }
        await Competency.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, message: 'Competency deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete competency' });
    }
};

const createCompetencyUpload = () => {
    const storage = multer.diskStorage({
        destination: (req, file, cb) => {
            const dir = path.join(process.cwd(), 'includes', 'images', 'competencies', new Date().getFullYear().toString(), String(new Date().getMonth() + 1).padStart(2, '0'));
            if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
            cb(null, dir);
        },
        filename: (req, file, cb) => {
            const ext = path.extname(file.originalname);
            cb(null, `${Date.now()}_${Math.random().toString(36).substring(2, 10)}${ext}`);
        }
    });
    return multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });
};

export const uploadCompetencyImage = [
    setCollectionName('competencies'),
    createCompetencyUpload().single('image')
];
export const handleCompetencyUploadError = handleUploadError;
