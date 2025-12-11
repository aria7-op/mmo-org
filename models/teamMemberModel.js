import mongoose from 'mongoose';

const teamMemberSchema = new mongoose.Schema({
    name: {
        en: {
            type: String,
            required: false,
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
    position: {
        en: {
            type: String,
            required: false,
            trim: true,
            enum: ['Board Member', 'Executive Director', 'Program Manager', 'Finance Manager', 'Operations Manager', 'Communication Manager', 'Field Coordinator', 'Other'],
            default: 'Other'
        },
        per: {
            type: String,
            trim: true,
            enum: ['عضو هیئت مدیره', 'مدیر اجرایی', 'مدیر برنامه', 'مدیر مالی', 'مدیر عملیاتی', 'مدیر ارتباطات', 'هماهنگ کننده میدانی', 'سایر'],
            default: 'سایر'
        },
        ps: {
            type: String,
            trim: true,
            enum: ['د هیئت مدیرې غړی', 'اجرایوي مدیر', 'د پروګرام مدیر', 'د مالي چارو مدیر', 'عملیاتي مدیر', 'د اړیکو مدیر', 'د ساحې هماهنگ کوونکی', 'نور'],
            default: 'نور'
        }
    },
    role: {
        type: String,
        enum: ['Board', 'Executive', 'Management', 'Staff', 'Volunteer'],
        default: 'Staff'
    },
    department: {
        en: {
            type: String,
            required: false,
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
    unit: {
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
    tenure: {
        startDate: {
            type: Date
        },
        endDate: {
            type: Date,
            required: false
        }
    },
    email: {
        type: String,
        required: false,
        trim: true,
        lowercase: true
    },
    phone: {
        type: String,
        required: false,
        trim: true
    },
    bio: {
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
    image: {
        url: String,
        filename: String,
        originalName: String,
        size: Number,
        mimetype: String
    },
    imageUrl: {
        type: String,
        trim: true
    },
    heroImage: {
        type: String,
        required: false
    },
    featured: {
        type: Boolean,
        default: false
    },
    order: {
        type: Number,
        default: 1
    },
    active: {
        type: Boolean,
        default: true
    },
    status: {
        type: String,
        enum: ["Draft", "Published", "Archived"],
        default: "Draft"
    }
}, {
    timestamps: true
});

// Index for better query performance
teamMemberSchema.index({ department: 1, active: 1 });
teamMemberSchema.index({ featured: 1, order: 1 });
teamMemberSchema.index({ name: 'text', position: 'text', department: 'text' });

const teamMemberModel = mongoose.model('ngo_team_members', teamMemberSchema);

export default teamMemberModel;