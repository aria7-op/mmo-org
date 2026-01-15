import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  title: {
    en: { type: String, required: true, trim: true },
    per: { type: String, trim: true },
    ps: { type: String, trim: true }
  },
  description: {
    en: { type: String, trim: true },
    per: { type: String, trim: true },
    ps: { type: String, trim: true }
  },
  coverImage: {
    url: String,
    filename: String,
    originalName: String,
    size: Number,
    mimetype: String
  },
  startDate: { type: Date },
  endDate: { type: Date },
  location: { type: String, trim: true },
  budget: { type: Number },
  tags: [{ type: String, trim: true }],
  gallery: [{
    url: String,
    filename: String,
    originalName: String,
    size: Number,
    mimetype: String
  }],
  order: { type: Number, default: 0 },
  status: { type: String, enum: ['Draft','Published','Archived'], default: 'Published' },
}, { timestamps: true });

projectSchema.index({ status: 1, order: 1, startDate: -1 });

export default mongoose.model('Project', projectSchema);
