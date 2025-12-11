import mongoose from "mongoose";

const Schema = mongoose.Schema;

const caseStudySchema = new Schema({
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
    challenge: {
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
    solution: {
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
    results: {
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
    program: {
        type: Schema.Types.ObjectId,
        ref: 'Program',
        required: false
    },
    focusArea: {
        type: Schema.Types.ObjectId,
        ref: 'FocusArea',
        required: false
    },
    province: {
        type: Schema.Types.ObjectId,
        ref: 'Province',
        required: false
    },
    documents: [{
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
    date: {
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

export default mongoose.model('CaseStudy', caseStudySchema);


