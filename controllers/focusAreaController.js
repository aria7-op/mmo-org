import FocusArea from '../models/focusAreaModel.js';
import { getImagePath, setCollectionName, handleUploadError, deleteImageFile } from '../middleware/imageUpload.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Helper function to transform relative image URLs to full URLs
const makeAbsoluteUrl = (url) => {
    if (!url) return url;
    if (url.startsWith('http://') || url.startsWith('https://')) {
        return url;
    }
    // Get base URL from request or use default
    const baseUrl = process.env.BACKEND_URL || 'https://backend.mmo.org.af';
    return url.startsWith('/') ? `${baseUrl}${url}` : `${baseUrl}/${url}`;
};

// Helper function to map frontend status values to backend enum values
const mapStatusToEnum = (status) => {
    if (!status) return 'Draft';
    
    const statusLower = status.toLowerCase();
    
    // Map common frontend values to backend enum values
    const statusMap = {
        'active': 'Published',
        'inactive': 'Draft',
        'published': 'Published',
        'draft': 'Draft',
        'archived': 'Archived',
        'true': 'Published',
        'false': 'Draft',
        '1': 'Published',
        '0': 'Draft'
    };
    
    // If it's already a valid enum value, return it as-is (with proper capitalization)
    if (['Draft', 'Published', 'Archived'].includes(status)) {
        return status;
    }
    
    // Map from frontend values
    if (statusMap[statusLower]) {
        return statusMap[statusLower];
    }
    
    // Default to Draft if unknown
    return 'Draft';
};

// Transform focus area image URLs in response
const transformFocusAreaImage = (focusArea) => {
    if (!focusArea) return focusArea;
    
    const transformed = focusArea.toObject ? focusArea.toObject({ virtuals: true }) : focusArea;
    
    if (transformed.image && transformed.image.url) {
        transformed.image.url = makeAbsoluteUrl(transformed.image.url);
    }

    // Derive status robustly from various possible legacy fields
    let derivedStatus = focusArea.status || transformed.status;

    const legacyCandidate = transformed.status ?? transformed.state ?? transformed.isActive ?? transformed.active ?? transformed.published;
    const legacyMapped = mapStatusToEnum(legacyCandidate);

    // If status is missing OR is still Draft but legacy indicates Published/Archived, prefer legacy
    if (!derivedStatus || (derivedStatus === 'Draft' && legacyMapped && legacyMapped !== 'Draft')) {
        derivedStatus = legacyMapped;
    }

    // Normalize to enum value and fallback to Draft if unknown
    transformed.status = mapStatusToEnum(derivedStatus) || 'Draft';
    
    return transformed;
};

export const getFocusAreas = async (req, res) => {
    try {
        const focusAreas = await FocusArea.find().populate('programs provinces').sort({ createdAt: -1 });

        // Debug logs: show route, count, and first few statuses before/after transform
        try {
            const routePath = req.originalUrl || req.url;
            const rawStatuses = focusAreas.slice(0, 5).map(doc => ({ id: doc._id?.toString(), status: doc.status }));
            console.log('📥 [getFocusAreas] route:', routePath, 'count:', focusAreas.length, 'rawStatuses:', rawStatuses);
        } catch (e) {
            console.warn('⚠️ [getFocusAreas] debug pre-transform log failed:', e?.message);
        }

        const transformed = focusAreas.map(transformFocusAreaImage);

        try {
            const outStatuses = transformed.slice(0, 5).map(doc => ({ id: doc._id?.toString?.() || doc._id, status: doc.status }));
            console.log('📤 [getFocusAreas] transformed statuses (first 5):', outStatuses);
        } catch (e) {
            console.warn('⚠️ [getFocusAreas] debug post-transform log failed:', e?.message);
        }

        res.status(200).json({ success: true, data: transformed });
    } catch (error) {
        console.error('❌ [getFocusAreas] error:', error?.message);
        res.status(500).json({ success: false, message: 'Failed to fetch focus areas' });
    }
};

export const getFocusArea = async (req, res) => {
    try {
        const focusArea = await FocusArea.findById(req.params.id).populate('programs provinces');
        if (!focusArea) return res.status(404).json({ success: false, message: 'Focus area not found' });
        const transformed = transformFocusAreaImage(focusArea);
        res.status(200).json({ success: true, data: transformed });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch focus area' });
    }
};

export const createFocusArea = async (req, res) => {
    try {
        const data = JSON.parse(req.body.data || '{}');
        
        // Map status from frontend values (active/inactive) to backend enum values
        // Accept status from either JSON 'data' or direct form fields
        let incomingStatus = data.status;
        if (incomingStatus === undefined || incomingStatus === null) {
            incomingStatus = req.body?.status ?? req.body?.isActive ?? req.body?.published;
        }
        if (incomingStatus !== undefined && incomingStatus !== null) {
            data.status = mapStatusToEnum(incomingStatus);
        }
        
        // Handle file upload - check both req.file and req.files (for upload.any())
        let uploadedFile = req.file;
        if (!uploadedFile && req.files && Array.isArray(req.files) && req.files.length > 0) {
            uploadedFile = req.files[0];
        }
        
        if (uploadedFile) {
            data.image = {
                url: getImagePath('focus_areas', uploadedFile.filename),
                filename: uploadedFile.filename,
                originalName: uploadedFile.originalname,
                size: uploadedFile.size,
                mimetype: uploadedFile.mimetype
            };
        }
        
        const focusArea = new FocusArea(data);
        await focusArea.save();
        const transformed = transformFocusAreaImage(focusArea);
        res.status(201).json({ success: true, data: transformed });
    } catch (error) {
        console.error('Error creating focus area:', error);
        res.status(500).json({ success: false, message: 'Failed to create focus area', error: error.message });
    }
};

export const updateFocusArea = async (req, res) => {
    try {
        const data = JSON.parse(req.body.data || '{}');
        
        console.log('📝 updateFocusArea - received data.status:', data.status);
        
        // Map status from frontend values (active/inactive) to backend enum values
        // Accept status from either JSON 'data' or direct form fields
        let incomingStatusUpdate = data.status;
        if (incomingStatusUpdate === undefined || incomingStatusUpdate === null) {
            incomingStatusUpdate = req.body?.status ?? req.body?.isActive ?? req.body?.published;
        }
        if (incomingStatusUpdate !== undefined && incomingStatusUpdate !== null) {
            const originalStatus = incomingStatusUpdate;
            data.status = mapStatusToEnum(incomingStatusUpdate);
            console.log('🔄 Status mapping:', { original: originalStatus, mapped: data.status });
        }
        
        // Handle file upload - check both req.file and req.files (for upload.any())
        let uploadedFile = req.file;
        if (!uploadedFile && req.files && Array.isArray(req.files) && req.files.length > 0) {
            uploadedFile = req.files[0];
        }
        
        if (uploadedFile) {
            // Delete old image if it exists
            const existingFocusArea = await FocusArea.findById(req.params.id);
            if (existingFocusArea && existingFocusArea.image && existingFocusArea.image.url) {
                const oldImagePath = existingFocusArea.image.url;
                if (oldImagePath) {
                    try {
                        deleteImageFile(oldImagePath);
                    } catch (deleteError) {
                        console.warn('Failed to delete old focus area image:', deleteError);
                    }
                }
            }
            
            data.image = {
                url: getImagePath('focus_areas', uploadedFile.filename),
                filename: uploadedFile.filename,
                originalName: uploadedFile.originalname,
                size: uploadedFile.size,
                mimetype: uploadedFile.mimetype
            };
        }
        
        // Ensure status is set if not provided (for existing documents that don't have it)
        if (!data.status) {
            const existingFocusArea = await FocusArea.findById(req.params.id);
            if (existingFocusArea && !existingFocusArea.status) {
                data.status = 'Draft'; // Set default status for existing documents
            }
        }
        
        console.log('💾 Saving focus area with status:', data.status);

        // Switch to document-based update to guarantee field persistence
        let focusArea = await FocusArea.findById(req.params.id);
        if (!focusArea) return res.status(404).json({ success: false, message: 'Focus area not found' });

        // Apply incoming fields explicitly
        Object.keys(data || {}).forEach((k) => {
            if (k === 'image' || k === 'status') return; // handled separately
            focusArea[k] = data[k];
        });

        // Apply image if present (already built above)
        if (data.image) {
            focusArea.image = data.image;
        }

        // Force-set status if provided
        if (data.status !== undefined && data.status !== null) {
            focusArea.status = data.status;
        }

        // Persist
        await focusArea.save();
        console.log('✅ Focus area updated, current status:', focusArea?.status);

        // Only set default Draft if still missing
        if (!focusArea.status) {
            focusArea.status = 'Draft';
            await focusArea.save();
        }
        
        const transformed = transformFocusAreaImage(focusArea);
        console.log('📤 Sending response with status:', transformed.status);
        res.status(200).json({ success: true, data: transformed });
    } catch (error) {
        console.error('Error updating focus area:', error);
        res.status(500).json({ success: false, message: 'Failed to update focus area', error: error.message });
    }
};

export const backfillFocusAreaStatus = async (req, res) => {
   try {
       // Strategy: if a doc has status missing/undefined/null, set to Published (or map from isActive/published)
       const candidates = await FocusArea.find({ $or: [ { status: { $exists: false } }, { status: null } ] });
       let updated = 0;
       for (const doc of candidates) {
           // Try to infer from legacy fields if they exist
           const legacy = doc.isActive ?? doc.published ?? doc.state ?? undefined;
           const mapped = mapStatusToEnum(legacy) || 'Published';
           doc.status = mapped;
           await doc.save();
           updated++;
       }
       return res.status(200).json({ success: true, updated, totalCandidates: candidates.length });
   } catch (error) {
       console.error('❌ [backfillFocusAreaStatus] error:', error?.message);
       return res.status(500).json({ success: false, message: 'Failed to backfill focus area status' });
   }
};

export const deleteFocusArea = async (req, res) => {
    try {
        const focusArea = await FocusArea.findById(req.params.id);
        if (!focusArea) return res.status(404).json({ success: false, message: 'Focus area not found' });
        
        // Delete associated image if it exists
        if (focusArea.image && focusArea.image.url) {
            try {
                deleteImageFile(focusArea.image.url);
            } catch (deleteError) {
                console.warn('Failed to delete focus area image:', deleteError);
            }
        }
        
        await FocusArea.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, message: 'Focus area deleted' });
    } catch (error) {
        console.error('Error deleting focus area:', error);
        res.status(500).json({ success: false, message: 'Failed to delete focus area', error: error.message });
    }
};

// Create upload middleware for focus areas that accepts any field name
const createFocusAreaUpload = () => {
    const storage = multer.diskStorage({
        destination: (req, file, cb) => {
            try {
                const baseImagesDir = path.join(process.cwd(), 'includes', 'images');
                const collectionDir = path.join(baseImagesDir, 'focus_areas');
                const now = new Date();
                const year = now.getFullYear();
                const month = String(now.getMonth() + 1).padStart(2, '0');
                const yearDir = path.join(collectionDir, year.toString());
                const monthDir = path.join(yearDir, month);
                
                [baseImagesDir, collectionDir, yearDir, monthDir].forEach(dir => {
                    if (!fs.existsSync(dir)) {
                        fs.mkdirSync(dir, { recursive: true });
                    }
                });
                
                cb(null, monthDir);
            } catch (error) {
                cb(error);
            }
        },
        filename: (req, file, cb) => {
            try {
                const timestamp = Date.now();
                const randomString = Math.random().toString(36).substring(2, 15);
                const ext = path.extname(file.originalname);
                const nameWithoutExt = path.basename(file.originalname, ext);
                const sanitizedName = nameWithoutExt.replace(/[^a-zA-Z0-9]/g, '_');
                const uniqueFilename = `${sanitizedName}_${timestamp}_${randomString}${ext}`;
                cb(null, uniqueFilename);
            } catch (error) {
                cb(error);
            }
        }
    });
    
    const fileFilter = (req, file, cb) => {
        const lowerExt = path.extname(file.originalname).toLowerCase().replace('.', '');
        const mime = (file.mimetype || '').toLowerCase();
        const allowedImages = /jpeg|jpg|png|gif|webp|svg/;
        const allowedMimeTypes = /^image\/(jpeg|jpg|png|gif|webp|svg\+xml)$/;
        const extname = allowedImages.test(lowerExt);
        const mimetype = allowedMimeTypes.test(mime);
        
        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only image files (JPEG, JPG, PNG, GIF, WebP, SVG) are allowed!'));
        }
    };
    
    return multer({
        storage: storage,
        limits: {
            fileSize: 100 * 1024 * 1024, // 100MB
            files: 5
        },
        fileFilter: fileFilter
    });
};

// Export upload middleware for focus areas - accept any field name
export const uploadFocusAreaImage = [
    setCollectionName('focus_areas'),
    createFocusAreaUpload().any() // Accept any field name - handles 'image', 'imageFile', or any other name
];
export const handleFocusAreaUploadError = handleUploadError;

// Simple status update function that bypasses validation
export const updateFocusAreaStatus = async (req, res) => {
    try {
        const { id } = req.params;
        let { status } = req.body;
        // Also accept alternative keys
        if (status === undefined || status === null) {
            status = req.body?.isActive ?? req.body?.published ?? req.body?.state;
        }
        
        console.log('🔄 updateFocusAreaStatus called with:', { id, status });
        
        // Map frontend status values (active/inactive) to backend enum values
        status = mapStatusToEnum(status);
        
        console.log('📝 Mapped status:', { original: req.body.status, mapped: status });
        
        // Update status
        const focusArea = await FocusArea.findByIdAndUpdate(
            id, 
            { status: status }, 
            { new: true }
        );
        
        if (!focusArea) {
            return res.status(404).json({
                success: false,
                message: 'Focus area not found'
            });
        }
        
        const transformed = transformFocusAreaImage(focusArea);
        
        console.log('✅ Focus area status updated successfully:', {
            id: focusArea._id,
            status: focusArea.status
        });
        
        res.status(200).json({
            success: true,
            message: 'Focus area status updated successfully',
            data: transformed
        });
    } catch (error) {
        console.error('❌ Error updating focus area status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update focus area status',
            error: error.message
        });
    }
};


