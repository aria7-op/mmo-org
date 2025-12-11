import mongoose from "mongoose";

const Schema = mongoose.Schema;

const successStorySchema = new Schema({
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
    story: {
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
    beneficiaryName: {
        type: String,
        trim: true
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
    video: {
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
        externalUrl: {
            type: String,
            required: false
        }
    },
    date: {
        type: Date,
        default: Date.now
    },
    featured: {
        type: Boolean,
        default: false
    },
    impact: {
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
    outcomes: {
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
    testimonial: {
        en: {
            type: String
        },
        per: {
            type: String
        },
        ps: {
            type: String
        }
    }
}, {
    timestamps: true
});

export default mongoose.model('SuccessStory', successStorySchema);


