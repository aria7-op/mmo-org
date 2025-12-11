import mongoose from "mongoose";

const Schema = mongoose.Schema;

const programSchema = new Schema({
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
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: false
    },
    status: {
        type: String,
        enum: ['planning', 'active', 'completed', 'suspended'],
        default: 'planning'
    },
    focusAreas: [{
        type: Schema.Types.ObjectId,
        ref: 'FocusArea'
    }],
    provinces: [{
        type: Schema.Types.ObjectId,
        ref: 'Province'
    }],
    beneficiaries: {
        type: Number,
        default: 0
    },
    budget: {
        type: Number,
        default: 0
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
    gallery: [{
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
    programManager: {
        type: Schema.Types.ObjectId,
        ref: 'ngo_team_members',
        required: false
    },
    partners: {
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
    featured: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

export default mongoose.model('Program', programSchema);


