import Program from '../models/programModel.js';
import { uploadSingle, getImagePath } from '../middleware/imageUpload.js';

export const getPrograms = async (req, res) => {
    try {
        const programs = await Program.find().populate('focusAreas provinces programManager').sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: programs });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch programs' });
    }
};

export const getProgram = async (req, res) => {
    try {
        const program = await Program.findById(req.params.id).populate('focusAreas provinces programManager');
        if (!program) {
            return res.status(404).json({ success: false, message: 'Program not found' });
        }
        res.status(200).json({ success: true, data: program });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch program' });
    }
};

export const createProgram = async (req, res) => {
    try {
        const data = JSON.parse(req.body.data || '{}');
        if (req.file) {
            data.heroImage = {
                url: getImagePath('programs', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }
        const program = new Program(data);
        await program.save();
        res.status(201).json({ success: true, data: program });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to create program' });
    }
};

export const updateProgram = async (req, res) => {
    try {
        const data = JSON.parse(req.body.data || '{}');
        if (req.file) {
            data.heroImage = {
                url: getImagePath('programs', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }
        const program = await Program.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
        if (!program) {
            return res.status(404).json({ success: false, message: 'Program not found' });
        }
        res.status(200).json({ success: true, data: program });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update program' });
    }
};

export const deleteProgram = async (req, res) => {
    try {
        const program = await Program.findByIdAndDelete(req.params.id);
        if (!program) {
            return res.status(404).json({ success: false, message: 'Program not found' });
        }
        res.status(200).json({ success: true, message: 'Program deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete program' });
    }
};


