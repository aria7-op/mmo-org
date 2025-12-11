import mongoose from "mongoose";
const Schema = mongoose.Schema;

const opportunitySchema = new Schema({
    title: {
        en: {
            type: String,
            maxLength: 200
        },
        per: {
            type: String,
            maxLength: 200
        },
        ps: {
            type: String,
            maxLength: 200
        }
    },
     type: {
        type: String,
        enum: ['job', 'volunteer', 'partnership', 'other'],
        lowercase: true,
        required: false
    },
    position: {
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
    description: {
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
    department: {
        type: String,
        enum: ['programs', 'finance', 'operations', 'communications', 'field', 'administration', 'other'],
        lowercase: true
    },
    // NGO-specific fields
    program: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Program',
        required: false
    },
    location: {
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
    province: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Province',
        required: false
    },
    requirements: {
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
    responsibilities: {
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
    Participants: {
        type: Number
    },
    duration: {
        type: String,
        maxLength: 50
    },
    heroImage: {
        type: String,
        required: false
    },
     startDate: {
        type: Date,
    },
    endDate: {
        type: Date
    },
    compensation: {
        type: String
    },
    // Type-specific fields
    // Job-specific fields
    salary: {
        type: String
    },
    employmentType: {
        type: String,
        enum: ['full-time', 'part-time', 'contract', 'temporary']
    },
    experienceLevel: {
        type: String,
        enum: ['entry-level', 'mid-level', 'senior', 'executive']
    },
    // Fellowship-specific fields
    fellowshipDuration: {
        en: { type: String },
        per: { type: String },
        ps: { type: String }
    },
    stipend: {
        en: { type: String },
        per: { type: String },
        ps: { type: String }
    },
    researchArea: {
        en: { type: String },
        per: { type: String },
        ps: { type: String }
    },
    mentor: {
        en: { type: String },
        per: { type: String },
        ps: { type: String }
    },
    // Internship-specific fields
    internshipDuration: {
        en: { type: String },
        per: { type: String },
        ps: { type: String }
    },
    academicCredit: {
        type: Boolean,
        default: false
    },
    supervisor: {
        en: { type: String },
        per: { type: String },
        ps: { type: String }
    },
    // Other/General fields
    applicationDeadline: {
        type: Date
    },
    applicationProcess: {
        en: { type: String },
        per: { type: String },
        ps: { type: String }
    },
    contactEmail: {
        type: String
    },
    status: {
        type: String,
        enum: ['Active', 'Inactive', 'Closed', 'Draft'],
        default: 'Draft'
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
},
 {
    timestamps: true
});

export default mongoose.model('ngo_opportunities', opportunitySchema); 