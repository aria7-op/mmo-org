import mongoose from "mongoose";

const Schema = mongoose.Schema;

const opportunityApplicationSchema = new Schema(
  {
    opportunityId: {
      type: Schema.Types.ObjectId,
      ref: 'ngo_opportunities',
      required: false,
      index: true
    },
    // NGO-specific fields
    skills: [{
      type: String
    }],
    experience: {
      type: String,
      trim: true
    },
    availability: {
      type: String,
      trim: true
    },
    interests: [{
      type: String
    }],
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'shortlisted', 'accepted', 'rejected'],
      default: 'pending'
    },
    assignedProgram: {
      type: Schema.Types.ObjectId,
      ref: 'Program',
      required: false
    },
    notes: {
      type: String,
      trim: true
    },
    documents: [{
      url: String,
      filename: String,
      originalName: String,
      size: Number,
      mimetype: String
    }],
    name: { type: String, required: false, trim: true },
    email: { type: String, required: false, trim: true },
    phone: { type: String, trim: true },
    resumeUrl: { type: String, trim: true },
    coverLetter: { type: String, trim: true },
    metadata: { type: Object },
  },
  { timestamps: true }
);

export default mongoose.model('ngo_opportunity_applications', opportunityApplicationSchema);

