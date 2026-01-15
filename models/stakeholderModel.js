import mongoose from 'mongoose';

const stakeholderSchema = new mongoose.Schema({
    name: {
        en: { type: String, required: true, trim: true },
        per: { type: String, trim: true },
        ps: { type: String, trim: true }
    },
    description: {
        en: { type: String, trim: true },
        per: { type: String, trim: true },
        ps: { type: String, trim: true }
    },
    type: {
        type: String,
        enum: ['Donor', 'Partner', 'Government', 'Community', 'Other'],
        default: 'Partner'
    },
    logo: {
        url: String,
        filename: String,
        originalName: String,
        size: Number,
        mimetype: String
    },
    website: {
        type: String,
        trim: true
    },
    order: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['Draft', 'Published', 'Archived'],
        default: 'Published'
    }
}, { timestamps: true });

stakeholderSchema.index({ type: 1, status: 1 });
stakeholderSchema.index({ order: 1 });

const Stakeholder = mongoose.model('Stakeholder', stakeholderSchema);
export default Stakeholder;
