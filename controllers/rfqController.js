import RFQ from '../models/rfqModel.js';
import { getDocumentPath } from '../middleware/imageUpload.js';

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
        let data = {};
        try {
            data = req.body && req.body.data ? JSON.parse(req.body.data) : (req.body && typeof req.body === 'object' ? req.body : {});
        } catch (parseErr) {
            console.error('RFQ create: invalid JSON in req.body.data', parseErr);
            return res.status(400).json({ success: false, message: 'Invalid RFQ data format' });
        }

        if (req.file) {
            data.document = {
                url: getDocumentPath('rfqs', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }

        // Normalize multilingual fields
        const toStr = (v) => typeof v === 'string' ? v.trim() : (v && typeof v === 'object' && typeof v.en === 'string') ? v.en.trim() : '';
        const ml = (obj, fallback = '') => ({
            en: toStr(obj) || fallback,
            per: (obj && typeof obj === 'object' && typeof obj.per === 'string') ? obj.per : '',
            ps: (obj && typeof obj === 'object' && typeof obj.ps === 'string') ? obj.ps : ''
        });

        const inferredTitle = data.document?.originalName ? data.document.originalName.replace(/\.[^.]+$/, '') : 'Untitled RFQ';
        data.title = ml(data.title, inferredTitle);
        const descriptionFallback = (data.title && data.title.en) ? data.title.en : 'Request for Quotation';
        data.description = ml(data.description, descriptionFallback);

        // Normalize dates
        const closing = data.deadline ? new Date(data.deadline) : new Date(Date.now() + 30*24*60*60*1000);
        data.deadline = isNaN(closing.getTime()) ? new Date(Date.now() + 30*24*60*60*1000) : closing;
        const publish = data.publishDate ? new Date(data.publishDate) : new Date();
        data.publishDate = isNaN(publish.getTime()) ? new Date() : publish;

        // Normalize status
        const mapStatus = (val) => {
            if (!val) return undefined;
            const v = String(val).toLowerCase();
            if (['published','active','open','1','true'].includes(v)) return 'published';
            if (['draft','inactive','0','false'].includes(v)) return 'draft';
            if (['closed','close'].includes(v)) return 'closed';
            if (['awarded','award'].includes(v)) return 'awarded';
            return 'draft';
        };
        if (data.status !== undefined) data.status = mapStatus(data.status);

        // Normalize type
        const mapType = (val) => {
            if (!val) return 'RFQ';
            const v = String(val).toUpperCase();
            return v.includes('RFP') ? 'RFP' : 'RFQ';
        };
        data.type = mapType(data.type);

        const rfq = new RFQ(data);
        await rfq.save();
        res.status(201).json({ success: true, data: rfq });
    } catch (error) {
        console.error('Failed to create RFQ:', error);
        if (error.name === 'ValidationError') {
            const validationErrors = Object.keys(error.errors || {}).map(k => ({ field: k, message: error.errors[k].message }));
            return res.status(400).json({ success: false, message: 'Validation failed', errors: validationErrors });
        }
        res.status(500).json({ success: false, message: 'Failed to create RFQ' });
    }
};

export const updateRFQ = async (req, res) => {
    try {
        let data = {};
        try {
            data = req.body && req.body.data ? JSON.parse(req.body.data) : (req.body && typeof req.body === 'object' ? req.body : {});
        } catch (parseErr) {
            console.error('RFQ update: invalid JSON in req.body.data', parseErr);
            return res.status(400).json({ success: false, message: 'Invalid RFQ data format' });
        }

        if (req.file) {
            data.document = {
                url: getDocumentPath('rfqs', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }

        // Optional normalization similar to create
        const toStr = (v) => typeof v === 'string' ? v.trim() : (v && typeof v === 'object' && typeof v.en === 'string') ? v.en.trim() : '';
        const ml = (obj) => obj ? ({
            en: toStr(obj) || (typeof obj.en === 'string' ? obj.en : ''),
            per: (obj && typeof obj.per === 'string') ? obj.per : '',
            ps: (obj && typeof obj.ps === 'string') ? obj.ps : ''
        }) : undefined;

        if (data.title) data.title = ml(data.title);
        if (data.description) data.description = ml(data.description);

        const mapStatus = (val) => {
            if (!val) return undefined;
            const v = String(val).toLowerCase();
            if (['published','active','open','1','true'].includes(v)) return 'published';
            if (['draft','inactive','0','false'].includes(v)) return 'draft';
            if (['closed','close'].includes(v)) return 'closed';
            if (['awarded','award'].includes(v)) return 'awarded';
            return undefined;
        };
        if (data.status) data.status = mapStatus(data.status);

        const mapType = (val) => {
            if (!val) return undefined;
            const v = String(val).toUpperCase();
            return v.includes('RFP') ? 'RFP' : 'RFQ';
        };
        if (data.type) data.type = mapType(data.type);

        const rfq = await RFQ.findByIdAndUpdate(req.params.id, data, { new: true });
        if (!rfq) return res.status(404).json({ success: false, message: 'RFQ not found' });
        res.status(200).json({ success: true, data: rfq });
    } catch (error) {
        console.error('Failed to update RFQ:', error);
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


