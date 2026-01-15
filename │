import SuccessStory from '../models/successStoryModel.js';
import { uploadSingle, getImagePath } from '../middleware/imageUpload.js';

// Helper function to transform relative image URLs to full URLs
const makeAbsoluteUrl = (url) => {
    if (!url) return url;
    if (url.startsWith('http://') || url.startsWith('https://')) {
        return url;
    }
    const baseUrl = process.env.BACKEND_URL || 'https://backend.mmo.org.af';
    return url.startsWith('/') ? `${baseUrl}${url}` : `${baseUrl}/${url}`;
};

// Normalize legacy collection path names (handle hyphen vs underscore mismatches)
const normalizeImagePath = (url) => {
    if (!url || typeof url !== 'string') return url;
    return url
        .replace('/includes/images/success-stories/', '/includes/images/success_stories/');
};

// Transform success story image URLs in response
const transformSuccessStoryImages = (story) => {
    if (!story) return story;
    
    const transformed = story.toObject ? story.toObject({ virtuals: true }) : story;
    
    // Transform images array
    if (transformed.images && Array.isArray(transformed.images)) {
        transformed.images = transformed.images.map(img => {
            if (img && img.url) {
                const normalized = normalizeImagePath(img.url);
                return { ...img, url: makeAbsoluteUrl(normalized) };
            }
            return img;
        });
    }
    
    return transformed;
};

export const getSuccessStories = async (req, res) => {
    try {
        const stories = await SuccessStory.find().populate('program focusArea province').sort({ date: -1 });
        const transformed = stories.map(transformSuccessStoryImages);
        res.status(200).json({ success: true, data: transformed });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch success stories' });
    }
};

export const getSuccessStory = async (req, res) => {
    try {
        const story = await SuccessStory.findById(req.params.id).populate('program focusArea province');
        if (!story) return res.status(404).json({ success: false, message: 'Success story not found' });
        const transformed = transformSuccessStoryImages(story);
        res.status(200).json({ success: true, data: transformed });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch success story' });
    }
};

export const createSuccessStory = async (req, res) => {
    try {
        // Parse the data from FormData
        let storyData = {};
        if (req.body.data) {
            try {
                storyData = JSON.parse(req.body.data);
            } catch (error) {
                console.error('Error parsing success story data:', error);
                return res.status(400).json({
                    success: false,
                    message: 'Invalid success story data format',
                    error: error.message
                });
            }
        }

        // Helper function to extract string value
        const toStr = (v) => {
            if (typeof v === 'string' && v.trim()) return v.trim();
            if (v && typeof v === 'object') {
                if (typeof v.en === 'string' && v.en.trim()) return v.en.trim();
                if (typeof v === 'string' && v.trim()) return v.trim();
            }
            return null;
        };

        // Normalize multilingual fields - ensure en is not empty for required fields
        const normalizeML = (obj, required = false) => {
            const enValue = toStr(obj?.en) || toStr(obj);
            const perValue = toStr(obj?.per);
            const psValue = toStr(obj?.ps);
            
            if (required && !enValue) {
                return null; // Will trigger validation error
            }
            
            return {
                en: enValue || '',
                per: perValue || '',
                ps: psValue || ''
            };
        };

        // Validate required fields
        const titleML = normalizeML(storyData.title, true);
        const storyML = normalizeML(storyData.story, true);

        if (!titleML || !titleML.en) {
            return res.status(400).json({
                success: false,
                message: 'Title (English) is required',
                error: 'title.en is required'
            });
        }

        if (!storyML || !storyML.en) {
            return res.status(400).json({
                success: false,
                message: 'Story (English) is required',
                error: 'story.en is required'
            });
        }

        // Handle image upload
        let imagesData = [];
        if (req.file) {
            imagesData.push({
                url: getImagePath('success_stories', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            });
        }

        // Build the story object with normalized multilingual fields
        const storyObj = {
            title: titleML,
            story: storyML,
            beneficiaryName: storyData.beneficiaryName || '',
            program: storyData.program || null,
            focusArea: storyData.focusArea || null,
            province: storyData.province || null,
            images: imagesData.length > 0 ? imagesData : (storyData.images || []),
            video: storyData.video || null,
            date: storyData.date ? new Date(storyData.date) : new Date(),
            featured: storyData.featured || false
        };

        // Add optional multilingual fields only if they have values
        if (storyData.impact) {
            const impactML = normalizeML(storyData.impact);
            if (impactML && impactML.en) {
                storyObj.impact = impactML;
            }
        }
        if (storyData.outcomes) {
            const outcomesML = normalizeML(storyData.outcomes);
            if (outcomesML && outcomesML.en) {
                storyObj.outcomes = outcomesML;
            }
        }
        if (storyData.testimonial) {
            const testimonialML = normalizeML(storyData.testimonial);
            if (testimonialML && testimonialML.en) {
                storyObj.testimonial = testimonialML;
            }
        }

        const story = new SuccessStory(storyObj);
        await story.save();
        const transformed = transformSuccessStoryImages(story);
        res.status(201).json({ success: true, data: transformed });
    } catch (error) {
        console.error('Error creating success story:', error);
        
        // Handle validation errors specifically
        if (error.name === 'ValidationError') {
            const validationErrors = Object.keys(error.errors || {}).map(key => ({
                field: key,
                message: error.errors[key].message
            }));
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: validationErrors,
                error: error.message
            });
        }
        
        res.status(500).json({ 
            success: false, 
            message: 'Failed to create success story',
            error: error.message
        });
    }
};

export const updateSuccessStory = async (req, res) => {
    try {
        // Parse the data from FormData
        let storyData = {};
        if (req.body.data) {
            try {
                storyData = JSON.parse(req.body.data);
            } catch (error) {
                console.error('Error parsing success story data:', error);
                return res.status(400).json({
                    success: false,
                    message: 'Invalid success story data format',
                    error: error.message
                });
            }
        }

        // Normalize multilingual fields
        const normalizeML = (obj) => {
            if (!obj) return undefined;
            const toStr = (v) => {
                if (typeof v === 'string') return v;
                if (v && typeof v === 'object') return typeof v.en === 'string' ? v.en : '';
                return '';
            };
            return {
                en: toStr(obj?.en) || toStr(obj) || '',
                per: toStr(obj?.per) || '',
                ps: toStr(obj?.ps) || ''
            };
        };

        // Build update object
        const updateObj = {};

        // Only include fields that are provided
        if (storyData.title !== undefined) updateObj.title = normalizeML(storyData.title);
        if (storyData.story !== undefined) updateObj.story = normalizeML(storyData.story);
        if (storyData.beneficiaryName !== undefined) updateObj.beneficiaryName = storyData.beneficiaryName;
        if (storyData.program !== undefined) updateObj.program = storyData.program || null;
        if (storyData.focusArea !== undefined) updateObj.focusArea = storyData.focusArea || null;
        if (storyData.province !== undefined) updateObj.province = storyData.province || null;
        if (storyData.date !== undefined) updateObj.date = storyData.date ? new Date(storyData.date) : new Date();
        if (storyData.featured !== undefined) updateObj.featured = storyData.featured;
        if (storyData.impact !== undefined) updateObj.impact = normalizeML(storyData.impact);
        if (storyData.outcomes !== undefined) updateObj.outcomes = normalizeML(storyData.outcomes);
        if (storyData.testimonial !== undefined) updateObj.testimonial = normalizeML(storyData.testimonial);
        if (storyData.video !== undefined) updateObj.video = storyData.video;

        // Handle image upload
        if (req.file) {
            if (!updateObj.images) updateObj.images = [];
            updateObj.images.push({
                url: getImagePath('success_stories', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            });
        } else if (storyData.images !== undefined) {
            updateObj.images = storyData.images;
        }

        const story = await SuccessStory.findByIdAndUpdate(req.params.id, updateObj, { new: true });
        if (!story) return res.status(404).json({ success: false, message: 'Success story not found' });
        const transformed = transformSuccessStoryImages(story);
        res.status(200).json({ success: true, data: transformed });
    } catch (error) {
        console.error('Error updating success story:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to update success story',
            error: error.message
        });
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
