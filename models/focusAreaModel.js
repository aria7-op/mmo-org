import mongoose from "mongoose";

const Schema = mongoose.Schema;

const focusAreaSchema = new Schema({
    name: {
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
    icon: {
        type: String,
        required: false
    },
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
    programs: [{
        type: Schema.Types.ObjectId,
        ref: 'Program'
    }],
    provinces: [{
        type: Schema.Types.ObjectId,
        ref: 'Province'
    }],
    statistics: {
        beneficiaries: {
            type: Number,
            default: 0
        },
        projects: {
            type: Number,
            default: 0
        }
    },
    achievements: {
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
    featured: {
        type: Boolean,
        default: false
    },
    status: {
        type: String,
        enum: ['Draft', 'Published', 'Archived'],
        default: 'Draft'
    }
}, {
    timestamps: true
});

export default mongoose.model('FocusArea', focusAreaSchema);


