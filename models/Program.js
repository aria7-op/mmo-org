import mongoose from 'mongoose';
const Schema = mongoose.Schema;

// Program Schema
const programSchema = new Schema({
    title: {
        en: { type: String, required: true },
        dr: { type: String, required: true },
        ps: { type: String, required: true }
    },
    description: {
        en: { type: String, required: true },
        dr: { type: String, required: true },
        ps: { type: String, required: true }
    },
    overview: {
        en: { type: String, required: true },
        dr: { type: String, required: true },
        ps: { type: String, required: true }
    },
    slug: { 
        type: String, 
        required: true, 
        unique: true,
        lowercase: true,
        trim: true
    },
    readMoreLink: {
        en: { type: String, required: true },
        dr: { type: String, default: '' },
        ps: { type: String, default: '' }
    },
    features: [{
        icon: { type: String, required: true },
        title: {
            en: { type: String, required: true },
            dr: { type: String, required: true },
            ps: { type: String, required: true }
        },
        description: {
            en: { type: String, required: true },
            dr: { type: String, required: true },
            ps: { type: String, required: true }
        }
    }],
    impacts: [{
        number: {
            en: { type: String, required: true },
            dr: { type: String, required: true },
            ps: { type: String, required: true }
        },
        label: {
            en: { type: String, required: true },
            dr: { type: String, required: true },
            ps: { type: String, required: true }
        }
    }],
    heroImage: {
        url: { type: String },
        filename: { type: String },
        mimetype: { type: String },
        size: { type: Number }
    },
    logo: {
        url: { type: String },
        filename: { type: String },
        mimetype: { type: String },
        size: { type: Number }
    },
    isActive: {
        type: Boolean,
        default: true
    },
    order: {
        type: Number,
        default: 0
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: false
    },
    updatedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

// Index for better performance
programSchema.index({ slug: 1 });
programSchema.index({ isActive: 1 });
programSchema.index({ order: 1 });

export default mongoose.model('Program', programSchema);
