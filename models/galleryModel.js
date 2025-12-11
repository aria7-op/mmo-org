import mongoose from "mongoose";

const Schema = mongoose.Schema;

const gallerySchema = new Schema(
    {
        title: {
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
        // Indicates whether primary media is an image or video
        mediaType: {
            type: String,
            enum: ['image', 'video'],
            default: 'image'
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
        // Primary video (if mediaType === 'video')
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
            size: {
                type: Number,
                required: false
            },
            mimetype: {
                type: String,
                required: false
            },
            externalUrl: {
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
        heroImage: {
            type: String,
            required: false
        },
        category: {
            en: { type: String },
            per: { type: String },
            ps: { type: String }
        },
        description: {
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
        // NGO-specific associations
        program: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Program',
            required: false
        },
        project: {
            type: String,
            required: false
        },
        event: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'ngo_events',
            required: false
        },
        province: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Province',
            required: false
        },
        featured: {
            type: Boolean,
            default: false
        },
        status: {
            type: String,
            enum: ['published', 'draft', 'review', 'archived'],
            default: 'published'
        },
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

    export default mongoose.model("ngo_gallery", gallerySchema);