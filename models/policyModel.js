import mongoose from "mongoose";

const Schema = mongoose.Schema;

const policySchema = new Schema({
    title: {
        en: {
            type: String,
            required: true,
            trim: true
        },
        per: {
            type: String,
            trim: true
        },
        ps: {
            type: String,
            trim: true
        }
    },
    content: {
        en: {
            type: String,
            required: true
        },
        per: {
            type: String
        },
        ps: {
            type: String
        }
    },
    category: {
        en: {
            type: String,
            enum: ['HR', 'Finance', 'Operations', 'Programs', 'Governance', 'Other'],
            default: 'Other'
        },
        per: {
            type: String,
            enum: ['منابع انسانی', 'مالی', 'عملیاتی', 'برنامه‌ها', 'حکمرانی', 'سایر'],
            default: 'سایر'
        },
        ps: {
            type: String,
            enum: ['انساني سرچینې', 'مالي', 'عملیاتي', 'پروګرامونه', 'حکومت', 'نور'],
            default: 'نور'
        }
    },
    document: {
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
    version: {
        type: String,
        default: '1.0'
    },
    effectiveDate: {
        type: Date,
        required: true
    },
    lastUpdated: {
        type: Date,
        default: Date.now
    },
    status: {
        type: String,
        enum: ['draft', 'active', 'archived'],
        default: 'draft'
    },
    featured: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

export default mongoose.model('Policy', policySchema);


