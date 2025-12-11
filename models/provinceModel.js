import mongoose from "mongoose";

const Schema = mongoose.Schema;

const provinceSchema = new Schema({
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
    code: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    region: {
        en: {
            type: String,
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
    programs: [{
        type: Schema.Types.ObjectId,
        ref: 'Program'
    }],
    focusAreas: [{
        type: Schema.Types.ObjectId,
        ref: 'FocusArea'
    }],
    projects: [{
        type: String
    }],
    statistics: {
        beneficiaries: {
            type: Number,
            default: 0
        },
        programs: {
            type: Number,
            default: 0
        }
    },
    beneficiaries: {
        type: Number,
        default: 0
    },
    startDate: {
        type: Date
    },
    status: {
        type: String,
        enum: ['active', 'inactive', 'planned'],
        default: 'active'
    },
    contactInfo: {
        name: {
            type: String
        },
        email: {
            type: String
        },
        phone: {
            type: String
        },
        address: {
            type: String
        }
    },
    localPartners: {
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

export default mongoose.model('Province', provinceSchema);


