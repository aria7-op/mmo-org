import FocusArea from '../models/focusAreaModel.js';
import { uploadSingle, getImagePath } from '../middleware/imageUpload.js';

export const getFocusAreas = async (req, res) => {
    try {
        const focusAreas = await FocusArea.find().populate('programs provinces').sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: focusAreas });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch focus areas' });
    }
};

export const getFocusArea = async (req, res) => {
    try {
        const focusArea = await FocusArea.findById(req.params.id).populate('programs provinces');
        if (!focusArea) return res.status(404).json({ success: false, message: 'Focus area not found' });
        res.status(200).json({ success: true, data: focusArea });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch focus area' });
    }
};

export const createFocusArea = async (req, res) => {
    try {
        const data = JSON.parse(req.body.data || '{}');
        if (req.file) {
            data.image = {
                url: getImagePath('focus-areas', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }
        const focusArea = new FocusArea(data);
        await focusArea.save();
        res.status(201).json({ success: true, data: focusArea });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to create focus area' });
    }
};

export const updateFocusArea = async (req, res) => {
    try {
        const data = JSON.parse(req.body.data || '{}');
        if (req.file) {
            data.image = {
                url: getImagePath('focus-areas', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }
        const focusArea = await FocusArea.findByIdAndUpdate(req.params.id, data, { new: true });
        if (!focusArea) return res.status(404).json({ success: false, message: 'Focus area not found' });
        res.status(200).json({ success: true, data: focusArea });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update focus area' });
    }
};

export const deleteFocusArea = async (req, res) => {
    try {
        const focusArea = await FocusArea.findByIdAndDelete(req.params.id);
        if (!focusArea) return res.status(404).json({ success: false, message: 'Focus area not found' });
        res.status(200).json({ success: true, message: 'Focus area deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete focus area' });
    }
};


