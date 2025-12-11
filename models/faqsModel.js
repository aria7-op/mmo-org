import mongoose from "mongoose";
const Schema = mongoose.Schema;

const faqsSchema = new Schema(
{
    question: {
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
    answer: {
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
    category: {
      type: String,
      required: false,
      enum: ['general', 'programs', 'donations', 'volunteer', 'jobs', 'partnerships', 'projects', 'contact', 'other'],
      default: 'general'
    },
    tags: {
      en: {
        type: [String],
        default: []
      },
      per: {
        type: [String],
        default: []
      },
      ps: {
        type: [String],
        default: []
      }
    },
    priority: {
      type: Number,
      default: 0,
      min: 0,
      max: 10
    },
    isActive: {
      type: Boolean,
      default: true
    },
    status: {
      type: String,
      enum: ["Draft", "Published", "Archived"],
      default: "Draft"
    },
    isFeatured: {
      type: Boolean,
      default: false
    },
    searchCount: {
      type: Number,
      default: 0
    },
    viewCount: {
      type: Number,
      default: 0
    },
    helpfulCount: {
      type: Number,
      default: 0
    },
    notHelpfulCount: {
      type: Number,
      default: 0
    },
    lastSearched: {
      type: Date
    },
    relatedFaqs: [{
      type: Schema.Types.ObjectId,
      ref: 'ngo_faqs'
    }],
    image: {
      url: String,
      filename: String,
      originalName: String,
      size: Number,
      mimetype: String
    },
    heroImage: {
      type: String,
      required: false
    }
},
{
    timestamps: true
});

// Index for better search performance
// Text indexes for multilingual search
faqsSchema.index({ 
  'question.en': 'text', 
  'question.per': 'text', 
  'question.ps': 'text',
  'answer.en': 'text', 
  'answer.per': 'text', 
  'answer.ps': 'text',
  tags: 'text' 
});
faqsSchema.index({ category: 1, isActive: 1 });
faqsSchema.index({ searchCount: -1 });
faqsSchema.index({ priority: -1, searchCount: -1 });

export default mongoose.model('ngo_faqs', faqsSchema);