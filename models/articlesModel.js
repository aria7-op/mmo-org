import mongoose from "mongoose";
const Schema = mongoose.Schema;

const articleSchema = new Schema({
    title: {
        en: {
            type: String,
            maxLength: 2000
        },
        per: {
            type: String,
            maxLength: 2000
        },
        ps: {
            type: String,
            maxLength: 2000
        }
    },
    content: {
        en: {
            type: String,
        },
        per: {
            type: String,
        },
        ps: {
            type: String,
        }
    },
    abstract: {
        en: {
            type: String,
        },
        per: {
            type: String,
        },
        ps: {
            type: String,
        }
    },
    authors: {
        en: {
            type: String
        },
        per: {
            type: String
        },
        ps: {
            type: String
        }
    },
    Author: {
        type: String
    },
    heroImage: {
        type: String,
        required: false
    },
    publishDate: {
        type: Date
    },
    publicationDate: {
        type: Date
    },
    publishBy: {
        type: String
    },
    reportType: {
        en: {
            type: String,
            enum: ['Annual Report', 'Progress Report', 'Research Report', 'Policy Document', 'Publication', 'Other'],
            default: 'Other'
        },
        per: {
            type: String,
            enum: ['گزارش سالانه', 'گزارش پیشرفت', 'گزارش تحقیقاتی', 'سند سیاست', 'انتشارات', 'سایر'],
            default: 'سایر'
        },
        ps: {
            type: String,
            enum: ['کلنی راپور', 'پرمختګ راپور', 'تحقیقاتي راپور', 'پالیسي سند', 'خپرونې', 'نور'],
            default: 'نور'
        }
    },
    category: {
        en: {
            type: String
        },
        per: {
            type: String
        },
        ps: {
            type: String
        }
    },
    language: {
        type: String,
        enum: ['English', 'Dari', 'Pashto'],
        default: 'English'
    },
    format: {
        type: String,
        enum: ['PDF', 'DOC', 'HTML'],
        default: 'PDF'
    },
    pages: {
        type: Number,
        default: 0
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
    provinceCoverage: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Province'
    }],
    featured: {
        type: Boolean,
        default: false
    },
    status: {
        type: String,
        enum: ['published', 'draft', 'review', 'archived'],
        default: 'published'
    },
    downloads: {
        type: Number,
        default: 0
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
    },
    downloadedBy: {
        type: [String],
        default: []
    },
    coverImage: {
        type: String
    },
    imageGallery: [{
        url: String
    }],
    image: {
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
    }]
}, {
    timestamps: true
});


export default mongoose.model('ngo_reports', articleSchema);