import mongoose from "mongoose";

const Schema = mongoose.Schema;

const complaintSchema = new Schema({
    type: {
        type: String,
        enum: ['complaint', 'feedback'],
        required: true,
        default: 'complaint'
    },
    category: {
        type: String,
        enum: ['service', 'staff', 'program', 'policy', 'other'],
        default: 'other'
    },
    subject: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    complainantName: {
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
    status: {
        type: String,
        enum: ['new', 'in-progress', 'resolved', 'closed'],
        default: 'new'
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'urgent'],
        default: 'medium'
    },
    assignedTo: {
        type: Schema.Types.ObjectId,
        ref: 'users',
        required: false
    },
    resolution: {
        message: {
            type: String,
            trim: true
        },
        resolvedBy: {
            type: Schema.Types.ObjectId,
            ref: 'users'
        },
        resolvedAt: {
            type: Date
        }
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
    createdAt: {
        type: Date,
        default: Date.now
    },
    resolvedAt: {
        type: Date,
        required: false
    },
    followUp: {
        type: Boolean,
        default: false
    },
    notes: {
        type: String,
        trim: true
    }
}, {
    timestamps: true
});

export default mongoose.model('Complaint', complaintSchema);


