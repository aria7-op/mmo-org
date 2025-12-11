import RFQ from '../models/rfqModel.js';
import { uploadSingle, getImagePath } from '../middleware/imageUpload.js';

export const getRFQs = async (req, res) => {
    try {
        const rfqs = await RFQ.find().sort({ publishDate: -1 });
        res.status(200).json({ success: true, data: rfqs });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch RFQs' });
    }
};

export const getRFQ = async (req, res) => {
    try {
        const rfq = await RFQ.findById(req.params.id);
        if (!rfq) return res.status(404).json({ success: false, message: 'RFQ not found' });
        res.status(200).json({ success: true, data: rfq });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch RFQ' });
    }
};

export const createRFQ = async (req, res) => {
    try {
        const data = JSON.parse(req.body.data || '{}');
        if (req.file) {
            data.document = {
                url: getImagePath('rfqs', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }
        const rfq = new RFQ(data);
        await rfq.save();
        res.status(201).json({ success: true, data: rfq });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to create RFQ' });
    }
};

export const updateRFQ = async (req, res) => {
    try {
        const data = JSON.parse(req.body.data || '{}');
        if (req.file) {
            data.document = {
                url: getImagePath('rfqs', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }
        const rfq = await RFQ.findByIdAndUpdate(req.params.id, data, { new: true });
        if (!rfq) return res.status(404).json({ success: false, message: 'RFQ not found' });
        res.status(200).json({ success: true, data: rfq });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update RFQ' });
    }
};

export const deleteRFQ = async (req, res) => {
    try {
        const rfq = await RFQ.findByIdAndDelete(req.params.id);
        if (!rfq) return res.status(404).json({ success: false, message: 'RFQ not found' });
        res.status(200).json({ success: true, message: 'RFQ deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete RFQ' });
    }
};


