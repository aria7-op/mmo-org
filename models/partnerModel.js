import mongoose from 'mongoose';

const partnerSchema = new mongoose.Schema({
  name: {
    en: { type: String, required: true, trim: true },
    per: { type: String, trim: true },
    ps: { type: String, trim: true }
  },
  description: {
    en: { type: String, trim: true },
    per: { type: String, trim: true },
    ps: { type: String, trim: true }
  },
  type: { type: String, trim: true, default: 'Partner' },
  email: { type: String, trim: true },
  website: { type: String, trim: true },
  logo: {
    url: String,
    filename: String,
    originalName: String,
    size: Number,
    mimetype: String
  },
  order: { type: Number, default: 0 },
  status: { type: String, enum: ['Draft','Published','Archived'], default: 'Published' },
}, { timestamps: true });

partnerSchema.index({ status: 1, order: 1 });

export default mongoose.model('Partner', partnerSchema);
