import mongoose from "mongoose";

const Schema = mongoose.Schema;

const pageSettingsSchema = new Schema({
  pageName: {
    type: String,
    required: false,
    unique: true,
    trim: true
  },
  heroImages: [{
    type: Schema.Types.Mixed,
    validate: {
      validator: function(value) {
        // Accept either a plain string URL or an object with url property
        if (typeof value === 'string') {
          // Reject base64 encoded images (too large for DB)
          return !value.startsWith('data:image');
        }
        // If it's an object, it should have a url field
        return value && typeof value === 'object' && value.url;
      },
      message: 'Hero image must be a valid URL string or an object with url property. Base64 encoded images are not allowed.'
    }
  }],
  // Body image for use in hero section body content
  bodyImage: {
    type: Schema.Types.Mixed,
    validate: {
      validator: function(value) {
        // Accept either a plain string URL or an object with url property
        if (typeof value === 'string') {
          // Reject base64 encoded images (too large for DB)
          return !value.startsWith('data:image');
        }
        // If it's an object, it should have a url field
        return value && typeof value === 'object' && value.url;
      },
      message: 'Body image must be a valid URL string or an object with url property. Base64 encoded images are not allowed.'
    }
  },
  // Page-level title (fallback for all images)
  title: {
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
  // Page-level description (fallback for all images)
  description: {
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
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for better query performance
// Note: pageName index is automatically created by unique: true, so we don't need to create it manually
pageSettingsSchema.index({ isActive: 1 });

export default mongoose.model('PageSettings', pageSettingsSchema);