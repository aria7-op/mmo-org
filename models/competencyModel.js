import mongoose from 'mongoose';

const competencySchema = new mongoose.Schema({
    title: {
        en: { type: String, required: true, trim: true },
        per: { type: String, trim: true },
        ps: { type: String, trim: true }
    },
    description: {
        en: { type: String, required: true, trim: true },
        per: { type: String, trim: true },
        ps: { type: String, trim: true }
    },
    icon: {
        type: String, // CSS class for icon (e.g., 'fa-star')
        trim: true
    },
    image: {
        url: String,
        filename: String,
        originalName: String,
        size: Number,
        mimetype: String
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

competencySchema.index({ status: 1, order: 1 });

const Competency = mongoose.model('Competency', competencySchema);
export default Competency;
