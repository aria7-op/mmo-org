import mongoose from "mongoose";

const Schema = mongoose.Schema;

const newSchema = new Schema({
    title: {
        en: { type: String, trim: true },
        per: { type: String, trim: true },
        ps: { type: String, trim: true }
    },
    summary: {
        en: { type: String, trim: true },
        per: { type: String, trim: true },
        ps: { type: String, trim: true }
    },
    content: {
        en: { type: String, trim: true },
        per: { type: String, trim: true },
        ps: { type: String, trim: true }
    },
    category: {
        en: { type: String, trim: true },
        per: { type: String, trim: true },
        ps: { type: String, trim: true }
    },
    author: {
        en: { type: String, trim: true },
        per: { type: String, trim: true },
        ps: { type: String, trim: true }
    },
    publishedBy: {
        en: { type: String, trim: true },
        per: { type: String, trim: true },
        ps: { type: String, trim: true }
    },
    publishedDate: {
        type: Date,
    },
    status: {
        type: String,
        enum: ["Draft", "Published", "Archived"],
    },
    // NGO-specific fields
    program: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Program',
        required: false
    },
    focusArea: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FocusArea',
        required: false
    },
    province: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Province',
        required: false
    },
    featured: {
        type: Boolean,
        default: false
    },
    document_url: {
        type: String,
    },
    image: {
        url: {
            type: String,
            required: false
        },
    },
    heroImage: {
        url: {
            type: String,
            required: false
        },
        filename: {
            type: String,
            required: false
        },
        originalName: {
            type: String,
            required: false
        },
        size: {
            type: Number,
            required: false
        },
        mimetype: {
            type: String,
            required: false
        }
    },
    images: [{
        url: {
            type: String,
            required: false
        },
        filename: {
            type: String,
            required: false
        },
        originalName: {
            type: String,
            required: false
        },
        size: {
            type: Number,
            required: false
        },
        mimetype: {
            type: String,
            required: false
        }
    }],
    slug: {
        type: String,
        unique: true,
        sparse: true
    },
    views: {
        type: Number,
        default: 0
    },
    likes: {
        type: Number,
        default: 0
    },
    shares: {
        type: Number,
        default: 0
    },
    likedBy: {
        type: [String],
        default: []
    },
    sharedBy: {
        type: [String],
        default: []
    },
    viewedBy: {
        type: [String],
        default: []
    }
}, {
    timestamps: true
});

export default mongoose.model('ngo_news', newSchema);