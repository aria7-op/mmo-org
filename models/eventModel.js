import mongoose  from "mongoose";

const Schema = mongoose.Schema;

const eventSchema = new Schema({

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
    startTime: {
        type: String
    },
    endTime:{
        type: String
    },
    eventDate:{
        type: Date
    },
    endDate: {
        type: Date
    },
    isRepeating: {
        type: String,
    },
    repeatingPattern: {
        type: String,
        enum: ['Daily', 'Weekly', 'Monthly', "Yearly"],
        required: function() {
        return this.isRepeating === true;
        }
    },
    fees: {
        type: String
    },
    price:{
        type: String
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
    heroImage: {
        type: String,
        required: false
    },
    // NGO-specific fields
    program: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Program',
        required: false
    },
    focusArea: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FocusArea',
        required: false
    },
    province: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Province',
        required: false
    },
    eventType: {
        en: {
            type: String,
            enum: ['Workshop', 'Training', 'Meeting', 'Conference', 'Awareness', 'Other'],
            default: 'Other'
        },
        per: {
            type: String,
            enum: ['کارگاه', 'آموزش', 'جلسه', 'کنفرانس', 'آگاهی', 'سایر'],
            default: 'سایر'
        },
        ps: {
            type: String,
            enum: ['کارګاه', 'زده کړه', 'غونډه', 'کنفرانس', 'پوهه', 'نور'],
            default: 'نور'
        }
    },
    featured: {
        type: Boolean,
        default: false
    },
    organizeBy: {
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
    status: {
        type: String,
        enum: ['upcoming', 'ongoing', 'past', 'cancelled'],
        default: 'upcoming'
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
    views: {
        type: Number,
        default: 0
    },
    likes: {
        type: Number,
        default: 0
    },
    shares: {
        type: Number,
        default: 0
    },
    likedBy: [{
        type: String, // Store browser fingerprint or session ID
        default: []
    }],
    sharedBy: [{
        type: String, // Store browser fingerprint or session ID
        default: []
    }],
    viewedBy: [{
        type: String, // Store browser fingerprint or session ID
        default: []
    }]
},
{
    timestamps: true
});

export default mongoose.model("ngo_events", eventSchema);