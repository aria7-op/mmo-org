import mongoose from 'mongoose';

// Mock Cause model for now - replace with actual model later
const CauseSchema = new mongoose.Schema({
    title: {
        en: { type: String, default: '' },
        dr: { type: String, default: '' },
        ps: { type: String, default: '' }
    },
    description: {
        en: { type: String, default: '' },
        dr: { type: String, default: '' },
        ps: { type: String, default: '' }
    },
    image: {
        url: String,
        filename: String,
        originalName: String,
        size: Number,
        mimetype: String
    },
    goal: {
        en: { type: String, default: '' },
        dr: { type: String, default: '' },
        ps: { type: String, default: '' }
    },
    raised: { type: Number, default: 0 },
    category: String,
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

const Cause = mongoose.models.Cause || mongoose.model('Cause', CauseSchema);

export const getAllCauses = async (req, res) => {
    try {
        const causes = await Cause.find({ status: 'active' }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: causes });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch causes' });
    }
};

export const getCause = async (req, res) => {
    try {
        const cause = await Cause.findById(req.params.id);
        if (!cause) {
            return res.status(404).json({ success: false, message: 'Cause not found' });
        }
        res.status(200).json({ success: true, data: cause });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch cause' });
    }
};

export const createCause = async (req, res) => {
    try {
        const causeData = JSON.parse(req.body.data || '{}');
        const cause = new Cause(causeData);
        await cause.save();
        res.status(201).json({ success: true, data: cause });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to create cause' });
    }
};

export const updateCause = async (req, res) => {
    try {
        const causeData = JSON.parse(req.body.data || '{}');
        const cause = await Cause.findByIdAndUpdate(req.params.id, causeData, { new: true });
        if (!cause) {
            return res.status(404).json({ success: false, message: 'Cause not found' });
        }
        res.status(200).json({ success: true, data: cause });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update cause' });
    }
};

export const deleteCause = async (req, res) => {
    try {
        const cause = await Cause.findByIdAndDelete(req.params.id);
        if (!cause) {
            return res.status(404).json({ success: false, message: 'Cause not found' });
        }
        res.status(200).json({ success: true, message: 'Cause deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete cause' });
    }
};
