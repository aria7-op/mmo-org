import mongoose from "mongoose";

const Schema = mongoose.Schema;

const auditLogSchema = new Schema(
    {
        timestamp: {
            type: Date,
            default: Date.now,
            required: false
        },
        user: {
            type: String,
            required: false
        },
        userId: {
            type: String,
            required: false
        },
        action: {
            type: String,
            required: false,
            enum: ['CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'FAILED_LOGIN', 'BULK_UPDATE', 'EXPORT', 'IMPORT', 'VIEW', 'SEARCH', 'APPROVE', 'REJECT', 'ACCEPT', 'UNKNOWN']
        },
        resource: {
            type: String,
            required: false,
            enum: [
                'exhibition', 'event', 'article', 'gallery', 'user', 'system', 'audit', 'media', 'settings',
                'research', 'news', 'magazine', 'library', 'highlight', 'vision', 'team-member', 'opportunity',
                'ticket', 'contact', 'faq', 'newsletter', 'audio-tour', 'interactive-display', 'page-settings',
                'museum-hours', 'donation', 'visitor', 'dashboard', 'admin', 'session', 'about', 'directions', 'fees'
            ]
        },
        resourceId: {
            type: String,
            required: false
        },
        resourceName: {
            type: String,
            required: false
        },
        details: {
            type: String,
            required: false
        },
        ipAddress: {
            type: String,
            required: false
        },
        userAgent: {
            type: String,
            required: false
        },
        status: {
            type: String,
            required: false,
            enum: ['success', 'failed', 'warning'],
            default: 'success'
        },
        changes: {
            before: {
                type: Schema.Types.Mixed,
                default: null
            },
            after: {
                type: Schema.Types.Mixed,
                default: null
            }
        },
        sessionId: {
            type: String
        },
        requestId: {
            type: String
        },
        duration: {
            type: Number, // in milliseconds
            default: 0
        },
        errorMessage: {
            type: String
        },
        metadata: {
            type: Schema.Types.Mixed,
            default: {}
        }
    },
    {
        timestamps: true
    }
);

// Index for better query performance
auditLogSchema.index({ timestamp: -1 });
auditLogSchema.index({ userId: 1, timestamp: -1 });
auditLogSchema.index({ action: 1, timestamp: -1 });
auditLogSchema.index({ resource: 1, timestamp: -1 });
auditLogSchema.index({ status: 1, timestamp: -1 });

export default mongoose.model("auditLog", auditLogSchema);