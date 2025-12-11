import Policy from '../models/policyModel.js';
import { uploadSingle, getImagePath } from '../middleware/imageUpload.js';

export const getPolicies = async (req, res) => {
    try {
        const policies = await Policy.find().sort({ effectiveDate: -1 });
        res.status(200).json({ success: true, data: policies });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch policies' });
    }
};

export const getPolicy = async (req, res) => {
    try {
        const policy = await Policy.findById(req.params.id);
        if (!policy) return res.status(404).json({ success: false, message: 'Policy not found' });
        res.status(200).json({ success: true, data: policy });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch policy' });
    }
};

export const createPolicy = async (req, res) => {
    try {
        const data = JSON.parse(req.body.data || '{}');
        if (req.file) {
            data.document = {
                url: getImagePath('policies', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }
        const policy = new Policy(data);
        await policy.save();
        res.status(201).json({ success: true, data: policy });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to create policy' });
    }
};

export const updatePolicy = async (req, res) => {
    try {
        const data = JSON.parse(req.body.data || '{}');
        if (req.file) {
            data.document = {
                url: getImagePath('policies', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }
        const policy = await Policy.findByIdAndUpdate(req.params.id, data, { new: true });
        if (!policy) return res.status(404).json({ success: false, message: 'Policy not found' });
        res.status(200).json({ success: true, data: policy });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update policy' });
    }
};

export const deletePolicy = async (req, res) => {
    try {
        const policy = await Policy.findByIdAndDelete(req.params.id);
        if (!policy) return res.status(404).json({ success: false, message: 'Policy not found' });
        res.status(200).json({ success: true, message: 'Policy deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete policy' });
    }
};


