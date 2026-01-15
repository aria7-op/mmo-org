import AnnualReport from '../models/annualReportModel.js';
import { getImagePath, getDocumentPath } from '../middleware/imageUpload.js';

// Helper function to transform relative image URLs to full URLs
const makeAbsoluteUrl = (url) => {
    if (!url) return url;
    if (url.startsWith('http://') || url.startsWith('https://')) {
        return url;
    }
    const baseUrl = process.env.BACKEND_URL || 'https://backend.mmo.org.af';
    return url.startsWith('/') ? `${baseUrl}${url}` : `${baseUrl}/${url}`;
};

// Transform annual report image/document URLs in response
const transformAnnualReportFiles = (report) => {
    if (!report) return report;
    
    const transformed = report.toObject ? report.toObject({ virtuals: true }) : report;
    
    // Transform coverImage.url if it exists
    if (transformed.coverImage && transformed.coverImage.url) {
        transformed.coverImage.url = makeAbsoluteUrl(transformed.coverImage.url);
    }
    
    // Transform document.url if it exists
    if (transformed.document && transformed.document.url) {
        transformed.document.url = makeAbsoluteUrl(transformed.document.url);
    }
    
    return transformed;
};

export const getAnnualReports = async (req, res) => {
    try {
        const reports = await AnnualReport.find().sort({ year: -1 });
        const transformed = reports.map(transformAnnualReportFiles);
        res.status(200).json({ success: true, data: transformed });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch annual reports' });
    }
};

export const getAnnualReport = async (req, res) => {
    try {
        const report = await AnnualReport.findById(req.params.id);
        if (!report) return res.status(404).json({ success: false, message: 'Annual report not found' });
        const transformed = transformAnnualReportFiles(report);
        res.status(200).json({ success: true, data: transformed });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch annual report' });
    }
};

export const createAnnualReport = async (req, res) => {
    try {
        let data = {};
        try {
            data = req.body && req.body.data ? JSON.parse(req.body.data) : (req.body && typeof req.body === 'object' ? req.body : {});
        } catch (parseErr) {
            console.error('AnnualReport create: invalid JSON in req.body.data', parseErr);
            return res.status(400).json({ success: false, message: 'Invalid annual report data format' });
        }
        if (req.file) {
            // Check file type - if PDF/document, use document field, otherwise coverImage
            if (req.file.mimetype?.includes('pdf') || req.file.mimetype?.includes('document') || req.file.originalname?.toLowerCase().endsWith('.pdf')) {
                data.document = {
                    url: getDocumentPath('annual_reports', req.file.filename),
                    filename: req.file.filename,
                    originalName: req.file.originalname,
                    size: req.file.size,
                    mimetype: req.file.mimetype
                };
            } else {
                data.coverImage = {
                    url: getImagePath('annual_reports', req.file.filename),
                    filename: req.file.filename,
                    originalName: req.file.originalname,
                    size: req.file.size,
                    mimetype: req.file.mimetype
                };
            }
        }
        // Minimal defaults to avoid validation errors (title.en is required by model)
        const toStr = (v) => typeof v === 'string' ? v.trim() : (v && typeof v === 'object' && typeof v.en === 'string') ? v.en.trim() : '';
        const ml = (obj, fallback = '') => ({
            en: toStr(obj) || fallback,
            per: (obj && typeof obj === 'object' && typeof obj.per === 'string') ? obj.per : '',
            ps: (obj && typeof obj === 'object' && typeof obj.ps === 'string') ? obj.ps : ''
        });
        const inferredTitle = data.document?.originalName ? data.document.originalName.replace(/\.[^.]+$/, '') : (data.coverImage?.originalName ? data.coverImage.originalName.replace(/\.[^.]+$/, '') : 'Annual Report');
        data.title = ml(data.title, inferredTitle);
        // year is required and unique
        if (!data.year) {
            return res.status(400).json({ success: false, message: 'year is required' });
        }
        const report = new AnnualReport(data);
        await report.save();
        const transformed = transformAnnualReportFiles(report);
        res.status(201).json({ success: true, data: transformed });
    } catch (error) {
        console.error('Error creating annual report:', error);
        if (error.code === 11000) {
            return res.status(400).json({ success: false, message: 'Annual report for this year already exists', error: error.message });
        }
        res.status(500).json({ success: false, message: 'Failed to create annual report', error: error.message });
    }
};

export const updateAnnualReport = async (req, res) => {
    try {
        const data = JSON.parse(req.body.data || '{}');
        if (req.file) {
            // Check file type - if PDF/document, use document field, otherwise coverImage
            if (req.file.mimetype === 'application/pdf' || req.file.mimetype.includes('document')) {
                data.document = {
                    url: getImagePath('annual_reports', req.file.filename),
                    filename: req.file.filename,
                    originalName: req.file.originalname,
                    size: req.file.size,
                    mimetype: req.file.mimetype
                };
            } else {
                data.coverImage = {
                    url: getImagePath('annual_reports', req.file.filename),
                    filename: req.file.filename,
                    originalName: req.file.originalname,
                    size: req.file.size,
                    mimetype: req.file.mimetype
                };
            }
        }
        const report = await AnnualReport.findByIdAndUpdate(req.params.id, data, { new: true });
        if (!report) return res.status(404).json({ success: false, message: 'Annual report not found' });
        const transformed = transformAnnualReportFiles(report);
        res.status(200).json({ success: true, data: transformed });
    } catch (error) {
        console.error('Error updating annual report:', error);
        res.status(500).json({ success: false, message: 'Failed to update annual report', error: error.message });
    }
};

export const deleteAnnualReport = async (req, res) => {
    try {
        const report = await AnnualReport.findByIdAndDelete(req.params.id);
        if (!report) return res.status(404).json({ success: false, message: 'Annual report not found' });
        res.status(200).json({ success: true, message: 'Annual report deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete annual report' });
    }
};

