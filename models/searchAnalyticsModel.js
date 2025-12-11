import mongoose from "mongoose";
const Schema = mongoose.Schema;

const searchAnalyticsSchema = new Schema(
{
    query: {
      type: String,
      required: false,
      trim: true
    },
    searchCount: {
      type: Number,
      default: 1
    },
    resultsCount: {
      type: Number,
      default: 0
    },
    category: {
      type: String,
      enum: ['general', 'tickets', 'hours', 'facilities', 'photography', 'parking', 'accessibility', 'tours', 'events', 'membership', 'all'],
      default: 'all'
    },
    language: {
      type: String,
      default: 'en',
      enum: ['en', 'ps', 'per', 'ar', 'fr', 'de', 'zh', 'ru']
    },
    userAgent: {
      type: String
    },
    ipAddress: {
      type: String
    },
    sessionId: {
      type: String
    },
    lastSearched: {
      type: Date,
      default: Date.now
    },
    firstSearched: {
      type: Date,
      default: Date.now
    },
    clickedResults: [{
      faqId: {
        type: Schema.Types.ObjectId,
        ref: 'faqs'
      },
      clickedAt: {
        type: Date,
        default: Date.now
      }
    }],
    noResultsFound: {
      type: Boolean,
      default: false
    }
},
{
    timestamps: true
});

// Index for analytics queries
searchAnalyticsSchema.index({ query: 'text' });
searchAnalyticsSchema.index({ searchCount: -1 });
searchAnalyticsSchema.index({ lastSearched: -1 });
searchAnalyticsSchema.index({ category: 1, language: 1 });

export default mongoose.model('searchAnalytics', searchAnalyticsSchema);