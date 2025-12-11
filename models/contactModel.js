import mongoose from "mongoose";

const Schema = mongoose.Schema;

const contactSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters long'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
      validate: {
        validator: function(v) {
          return /^[a-zA-Z\s\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+$/.test(v);
        },
        message: 'Name can only contain letters and spaces'
      }
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      validate: {
        validator: function(v) {
          const email = v.toLowerCase().trim();
          
          // Basic structure check
          if (!email.includes('@') || email.split('@').length !== 2) {
            return false;
          }
          
          const [localPart, domain] = email.split('@');
          
          // Local part validation
          if (localPart.length === 0 || localPart.length > 64) {
            return false;
          }
          if (localPart.startsWith('.') || localPart.endsWith('.') || localPart.includes('..')) {
            return false;
          }
          if (!/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(localPart)) {
            return false;
          }
          
          // Domain validation
          if (domain.length === 0 || domain.length > 253) {
            return false;
          }
          if (!domain.includes('.') || domain.startsWith('.') || domain.endsWith('.') || domain.includes('..')) {
            return false;
          }
          if (!/^[a-zA-Z0-9.-]+$/.test(domain)) {
            return false;
          }
          
          // TLD validation
          const domainParts = domain.split('.');
          const tld = domainParts[domainParts.length - 1];
          if (tld.length < 2 || tld.length > 8) {
            return false;
          }
          if (!/^[a-zA-Z0-9]+$/.test(tld)) {
            return false;
          }
          
          return true;
        },
        message: 'Please provide a valid email address'
      }
    },
    subject: {
      type: String,
      trim: true,
      maxlength: [200, 'Subject cannot exceed 200 characters'],
      default: 'General Inquiry'
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
      trim: true,
      minlength: [10, 'Message must be at least 10 characters long'],
      maxlength: [5000, 'Message cannot exceed 5000 characters']
    },
    phone: {
      type: String,
      trim: true,
      validate: {
        validator: function(v) {
          if (!v) return true; // Optional field
          return /^[\+]?[1-9][\d]{0,15}$/.test(v);
        },
        message: 'Please provide a valid phone number'
      }
    },
    status: {
      type: String,
      enum: ['new', 'read', 'replied', 'closed'],
      default: 'new'
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium'
    },
    type: {
      type: String,
      enum: ['contact', 'complaint', 'feedback'],
      default: 'contact'
    },
    complaintType: {
      type: String,
      enum: ['service', 'staff', 'program', 'policy', 'other'],
      required: function() {
        return this.type === 'complaint';
      }
    },
    category: {
      type: String,
      enum: ['general', 'programs', 'donations', 'volunteer', 'jobs', 'media', 'partnership', 'other'],
      default: 'general'
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'users',
      required: false
    },
    resolution: {
      message: {
        type: String,
        trim: true
      },
      resolvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users'
      },
      resolvedAt: {
        type: Date
      }
    },
    followUp: {
      type: Boolean,
      default: false
    },
    ipAddress: {
      type: String,
      trim: true
    },
    userAgent: {
      type: String,
      trim: true
    },
    heroImage: {
      type: String,
      required: false
    },
    response: {
      message: {
        type: String,
        trim: true
      },
      respondedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users'
      },
      respondedAt: {
        type: Date
      }
    }
  },
  {
    timestamps: true
  }
);

// Index for better query performance
contactSchema.index({ email: 1 });
contactSchema.index({ status: 1 });
contactSchema.index({ createdAt: -1 });
contactSchema.index({ department: 1 });

// Virtual for formatted creation date
contactSchema.virtual('formattedDate').get(function() {
  return this.createdAt.toLocaleDateString();
});

// Ensure virtual fields are serialized
contactSchema.set('toJSON', { virtuals: true });

export default mongoose.model('ngo_contacts', contactSchema);