import CaseStudy from '../models/caseStudyModel.js';
import { uploadSingle, getImagePath } from '../middleware/imageUpload.js';

export const getCaseStudies = async (req, res) => {
    try {
        const studies = await CaseStudy.find().populate('program focusArea province').sort({ date: -1 });
        res.status(200).json({ success: true, data: studies });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch case studies' });
    }
};

export const getCaseStudy = async (req, res) => {
    try {
        const study = await CaseStudy.findById(req.params.id).populate('program focusArea province');
        if (!study) return res.status(404).json({ success: false, message: 'Case study not found' });
        res.status(200).json({ success: true, data: study });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch case study' });
    }
};

export const createCaseStudy = async (req, res) => {
    try {
        const data = JSON.parse(req.body.data || '{}');
        if (req.file) {
            if (!data.images) data.images = [];
            data.images.push({
                url: getImagePath('case-studies', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            });
        }
        const study = new CaseStudy(data);
        await study.save();
        res.status(201).json({ success: true, data: study });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to create case study' });
    }
};

export const updateCaseStudy = async (req, res) => {
    try {
        const data = JSON.parse(req.body.data || '{}');
        if (req.file) {
            if (!data.images) data.images = [];
            data.images.push({
                url: getImagePath('case-studies', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            });
        }
        const study = await CaseStudy.findByIdAndUpdate(req.params.id, data, { new: true });
        if (!study) return res.status(404).json({ success: false, message: 'Case study not found' });
        res.status(200).json({ success: true, data: study });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update case study' });
    }
};

export const deleteCaseStudy = async (req, res) => {
    try {
        const study = await CaseStudy.findByIdAndDelete(req.params.id);
        if (!study) return res.status(404).json({ success: false, message: 'Case study not found' });
        res.status(200).json({ success: true, message: 'Case study deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete case study' });
    }
};


