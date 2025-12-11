import SuccessStory from '../models/successStoryModel.js';
import { uploadSingle, getImagePath } from '../middleware/imageUpload.js';

export const getSuccessStories = async (req, res) => {
    try {
        const stories = await SuccessStory.find().populate('program focusArea province').sort({ date: -1 });
        res.status(200).json({ success: true, data: stories });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch success stories' });
    }
};

export const getSuccessStory = async (req, res) => {
    try {
        const story = await SuccessStory.findById(req.params.id).populate('program focusArea province');
        if (!story) return res.status(404).json({ success: false, message: 'Success story not found' });
        res.status(200).json({ success: true, data: story });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch success story' });
    }
};

export const createSuccessStory = async (req, res) => {
    try {
        const data = JSON.parse(req.body.data || '{}');
        if (req.file) {
            if (!data.images) data.images = [];
            data.images.push({
                url: getImagePath('success-stories', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            });
        }
        const story = new SuccessStory(data);
        await story.save();
        res.status(201).json({ success: true, data: story });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to create success story' });
    }
};

export const updateSuccessStory = async (req, res) => {
    try {
        const data = JSON.parse(req.body.data || '{}');
        if (req.file) {
            if (!data.images) data.images = [];
            data.images.push({
                url: getImagePath('success-stories', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            });
        }
        const story = await SuccessStory.findByIdAndUpdate(req.params.id, data, { new: true });
        if (!story) return res.status(404).json({ success: false, message: 'Success story not found' });
        res.status(200).json({ success: true, data: story });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update success story' });
    }
};

export const deleteSuccessStory = async (req, res) => {
    try {
        const story = await SuccessStory.findByIdAndDelete(req.params.id);
        if (!story) return res.status(404).json({ success: false, message: 'Success story not found' });
        res.status(200).json({ success: true, message: 'Success story deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete success story' });
    }
};


