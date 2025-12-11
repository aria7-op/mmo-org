import mongoose from 'mongoose';

const newsletterSchema = new mongoose.Schema({
  email: {
    type: String,
    required: false,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email']
  },
  status: {
    type: String,
    enum: ['active', 'unsubscribed', 'pending'],
    default: 'active'
  },
  subscribedAt: {
    type: Date,
    default: Date.now
  },
  unsubscribedAt: {
    type: Date
  },
  source: {
    type: String,
    default: 'website'
  },
  heroImage: {
    type: String,
    required: false
  },
  preferences: {
    events: {
      type: Boolean,
      default: true
    },
    exhibitions: {
      type: Boolean,
      default: true
    },
    news: {
      type: Boolean,
      default: true
    },
    research: {
      type: Boolean,
      default: false
    }
  }
}, {
  timestamps: true
});

// Index for better query performance
// Note: email index is automatically created by unique: true, so we don't need to create it manually
newsletterSchema.index({ status: 1 });
newsletterSchema.index({ subscribedAt: -1 });

// Static method to check if email exists
newsletterSchema.statics.findByEmail = function(email) {
  return this.findOne({ email: email.toLowerCase() });
};

// Static method to get active subscribers
newsletterSchema.statics.getActiveSubscribers = function() {
  return this.find({ status: 'active' });
};

// Instance method to unsubscribe
newsletterSchema.methods.unsubscribe = function() {
  this.status = 'unsubscribed';
  this.unsubscribedAt = new Date();
  return this.save();
};

export default mongoose.model('Newsletter', newsletterSchema);