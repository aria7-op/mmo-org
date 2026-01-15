import mongoose from "mongoose";

const Schema = mongoose.Schema;

const volunteerSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },
    phone: {
        type: String,
        trim: true
    },
    address: {
        type: String,
        trim: true
    },
    skills: [{
        type: String
    }],
    availability: {
        type: String,
        trim: true
    },
    interests: [{
        type: String
    }],
    experience: {
        type: String,
        trim: true
    },
    status: {
        type: String,
        enum: ['pending', 'active', 'inactive', 'rejected'],
        default: 'pending'
    },
    applicationDate: {
        type: Date,
        default: Date.now
    },
    assignedProgram: {
        type: Schema.Types.ObjectId,
        ref: 'Program',
        required: false
    },
    notes: {
        type: String,
        trim: true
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
    }
}, {
    timestamps: true
});

export default mongoose.model('Volunteer', volunteerSchema);


