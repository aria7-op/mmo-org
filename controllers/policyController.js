import Policy from '../models/policyModel.js';
import { uploadDocument, getDocumentPath } from '../middleware/imageUpload.js';

// Helper function to transform relative document URLs to full URLs
const makeAbsoluteUrl = (url) => {
    if (!url) return url;
    if (url.startsWith('http://') || url.startsWith('https://')) {
        return url;
    }
    const baseUrl = process.env.BACKEND_URL || 'https://backend.mmo.org.af';
    return url.startsWith('/') ? `${baseUrl}${url}` : `${baseUrl}/${url}`;
};

// Transform policy document URLs in response
const transformPolicyDocument = (policy) => {
    if (!policy) return policy;
    
    const transformed = policy.toObject ? policy.toObject({ virtuals: true }) : policy;
    
    // Transform document.url if it exists
    if (transformed.document && transformed.document.url) {
        transformed.document.url = makeAbsoluteUrl(transformed.document.url);
    }
    
    return transformed;
};

export const getPolicies = async (req, res) => {
    try {
        const policies = await Policy.find().sort({ effectiveDate: -1 });
        const transformed = policies.map(transformPolicyDocument);
        res.status(200).json({ success: true, data: transformed });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch policies' });
    }
};

export const getPolicy = async (req, res) => {
    try {
        const policy = await Policy.findById(req.params.id);
        if (!policy) return res.status(404).json({ success: false, message: 'Policy not found' });
        const transformed = transformPolicyDocument(policy);
        res.status(200).json({ success: true, data: transformed });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch policy' });
    }
};

export const createPolicy = async (req, res) => {
    try {
        let data = {};
        try {
            data = req.body && req.body.data ? JSON.parse(req.body.data) : (req.body && typeof req.body === 'object' ? req.body : {});
        } catch (parseErr) {
            console.error('Policy create: invalid JSON in req.body.data', parseErr);
            return res.status(400).json({ success: false, message: 'Invalid policy data format' });
        }

        // Attach document meta if file was uploaded
        if (req.file) {
            data.document = {
                url: getDocumentPath('policies', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }

        // Ensure required multilingual fields exist
        const toStr = (v) => typeof v === 'string' ? v.trim() : (v && typeof v === 'object' && typeof v.en === 'string') ? v.en.trim() : '';
        const ml = (obj, fallback = '') => ({
            en: toStr(obj) || fallback,
            per: (obj && typeof obj === 'object' && typeof obj.per === 'string') ? obj.per : '',
            ps: (obj && typeof obj === 'object' && typeof obj.ps === 'string') ? obj.ps : ''
        });

        // Defaults if client omitted
        const inferredTitle = data.document?.originalName ? data.document.originalName.replace(/\.[^.]+$/, '') : 'Untitled Policy';
        data.title = ml(data.title, inferredTitle);
        // If content.en missing, fall back to title.en to avoid validation error
        const contentFallback = (data.title && data.title.en) ? data.title.en : 'Policy Document';
        data.content = ml(data.content, contentFallback);

        // Normalize effectiveDate
        const asDate = data.effectiveDate ? new Date(data.effectiveDate) : new Date();
        data.effectiveDate = isNaN(asDate.getTime()) ? new Date() : asDate;

        // Normalize and map status values to model enum
        const mapStatus = (val) => {
            if (!val) return undefined;
            const v = String(val).toLowerCase();
            if (['published','active','enabled','1','true'].includes(v)) return 'active';
            if (['draft','inactive','disabled','0','false'].includes(v)) return 'draft';
            if (['archived','archive'].includes(v)) return 'archived';
            return 'draft';
        };
        if (data.status !== undefined) data.status = mapStatus(data.status);

        // Normalize category to fixed enums if provided as free text
        const mapCategory = (val, locale) => {
            if (!val) return undefined;
            const m = String(val).toLowerCase();
            // English mapping
            if (locale === 'en') {
                if (m.includes('hr')) return 'HR';
                if (m.includes('fin')) return 'Finance';
                if (m.includes('oper')) return 'Operations';
                if (m.includes('prog')) return 'Programs';
                if (m.includes('govern') || m.includes('gov')) return 'Governance';
                if (m.includes('other')) return 'Other';
                return 'Other';
            }
            // Persian mapping (rough keyword mapping)
            if (locale === 'per') {
                if (m.includes('منابع') || m.includes('انسان')) return 'منابع انسانی';
                if (m.includes('مال')) return 'مالی';
                if (m.includes('عمل')) return 'عملیاتی';
                if (m.includes('برنامه')) return 'برنامه‌ها';
                if (m.includes('حکم') || m.includes('حکمر')) return 'حکمرانی';
                return 'سایر';
            }
            // Pashto mapping
            if (locale === 'ps') {
                if (m.includes('انساني') || m.includes('انسان')) return 'انساني سرچینې';
                if (m.includes('مالي')) return 'مالي';
                if (m.includes('عمل')) return 'عملیاتي';
                if (m.includes('پروګ')) return 'پروګرامونه';
                if (m.includes('حکومت')) return 'حکومت';
                return 'نور';
            }
            return undefined;
        };
        if (data.category) {
            data.category = {
                en: mapCategory(data.category.en || data.category, 'en') || 'Other',
                per: mapCategory(data.category.per, 'per') || 'سایر',
                ps: mapCategory(data.category.ps, 'ps') || 'نور'
            }
        }

        // Validate required fields (after defaults)
        if (!data.title?.en || !data.content?.en) {
            return res.status(400).json({ success: false, message: 'title.en and content.en are required' });
        }

        const policy = new Policy(data);
        await policy.save();
        const transformed = transformPolicyDocument(policy);
        res.status(201).json({ success: true, data: transformed });
    } catch (error) {
        console.error('Failed to create policy:', error);
        if (error.name === 'ValidationError') {
            const validationErrors = Object.keys(error.errors || {}).map(k => ({ field: k, message: error.errors[k].message }));
            return res.status(400).json({ success: false, message: 'Validation failed', errors: validationErrors });
        }
        res.status(500).json({ success: false, message: 'Failed to create policy' });
    }
};

export const updatePolicy = async (req, res) => {
    try {
        let data = {};
        try {
            data = req.body && req.body.data ? JSON.parse(req.body.data) : (req.body && typeof req.body === 'object' ? req.body : {});
        } catch (parseErr) {
            console.error('Policy update: invalid JSON in req.body.data', parseErr);
            return res.status(400).json({ success: false, message: 'Invalid policy data format' });
        }

        if (req.file) {
            data.document = {
                url: getDocumentPath('policies', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }

        // Optional normalization similar to create (no strict validation here)
        const toStr = (v) => typeof v === 'string' ? v.trim() : (v && typeof v === 'object' && typeof v.en === 'string') ? v.en.trim() : '';
        const ml = (obj) => obj ? ({
            en: toStr(obj) || (typeof obj.en === 'string' ? obj.en : ''),
            per: (obj && typeof obj.per === 'string') ? obj.per : '',
            ps: (obj && typeof obj.ps === 'string') ? obj.ps : ''
        }) : undefined;

        if (data.title) data.title = ml(data.title);
        if (data.content) data.content = ml(data.content);

        const policy = await Policy.findByIdAndUpdate(req.params.id, data, { new: true });
        if (!policy) return res.status(404).json({ success: false, message: 'Policy not found' });
        const transformed = transformPolicyDocument(policy);
        res.status(200).json({ success: true, data: transformed });
    } catch (error) {
        console.error('Failed to update policy:', error);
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


