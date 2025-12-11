import AnnualReport from '../models/annualReportModel.js';
import { uploadSingle, getImagePath } from '../middleware/imageUpload.js';

export const getAnnualReports = async (req, res) => {
    try {
        const reports = await AnnualReport.find().sort({ year: -1 });
        res.status(200).json({ success: true, data: reports });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch annual reports' });
    }
};

export const getAnnualReport = async (req, res) => {
    try {
        const report = await AnnualReport.findById(req.params.id);
        if (!report) return res.status(404).json({ success: false, message: 'Annual report not found' });
        res.status(200).json({ success: true, data: report });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch annual report' });
    }
};

export const createAnnualReport = async (req, res) => {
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
        const report = new AnnualReport(data);
        await report.save();
        res.status(201).json({ success: true, data: report });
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
        res.status(200).json({ success: true, data: report });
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

