import mongoose from "mongoose";

const Schema = mongoose.Schema;

const annualReportSchema = new Schema({
    year: {
        type: Number,
        required: true,
        unique: true
    },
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
    description: {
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
    coverImage: {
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
    summary: {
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
    highlights: [{
        en: {
            type: String
        },
        per: {
            type: String
        },
        ps: {
            type: String
        }
    }],
    statistics: {
        type: Object,
        default: {}
    },
    financials: {
        type: Object,
        default: {}
    },
    publishDate: {
        type: Date,
        default: Date.now
    },
    featured: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

export default mongoose.model('AnnualReport', annualReportSchema);


