import opportunityApplication from '../models/opportunityApplication.js';
import { uploadSingle, handleUploadError, getImagePath } from '../middleware/imageUpload.js';
import mongoose from 'mongoose';

export const submitApplication = async (req, res) => {
  try {
    let data = req.body;
    
    // Handle multipart/form-data
    if (req.body.data) {
      data = typeof req.body.data === 'string' ? JSON.parse(req.body.data) : req.body.data;
    }
    
    // Map frontend form fields to backend model fields
    // Frontend Jobs form sends: position, firstName, lastName, email, phone, coverLetter, resume
    // Backend expects: opportunityId (optional), name, email, phone, resumeUrl, coverLetter
    const name = data.firstName && data.lastName 
      ? `${data.firstName} ${data.lastName}`.trim() 
      : data.name;
    
    const { opportunityId, email, phone, coverLetter, resumeUrl, position, metadata } = data;
    
    // opportunityId is optional for general job applications
    if (opportunityId && !mongoose.Types.ObjectId.isValid(opportunityId)) {
      return res.status(400).json({ success: false, message: 'Invalid opportunityId' });
    }
    
    if (!name || !email) {
      return res.status(400).json({ success: false, message: 'Name and email are required' });
    }

    // Get resume URL from uploaded file if available
    const finalResumeUrl = req.file ? req.file.actualPath || getImagePath('applications', req.file.filename) : resumeUrl;

    const applicationData = {
      opportunityId: opportunityId || null, // Optional for general applications
      name,
      email,
      phone: phone || '',
      resumeUrl: finalResumeUrl || '',
      coverLetter: coverLetter || '',
      metadata: {
        ...metadata,
        position: position || null, // Store position in metadata
        applicationType: opportunityId ? 'opportunity' : 'general'
      },
      status: 'pending'
    };

    const doc = await opportunityApplication.create(applicationData);
    return res.status(201).json({ 
      success: true, 
      data: doc, 
      message: 'Application submitted successfully! We will contact you soon.' 
    });
  } catch (err) {
    console.error('submitApplication error', err);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ success: false, message: 'Validation error', error: err.message });
    }
    return res.status(500).json({ success: false, message: 'Failed to submit application', error: err.message });
  }
};

export const listApplications = async (req, res) => {
  try {
    const { opportunityId } = req.query || {};
    const filter = opportunityId && mongoose.Types.ObjectId.isValid(opportunityId) ? { opportunityId } : {};
    const docs = await opportunityApplication.find(filter).sort({ createdAt: -1 });
    return res.json({ success: true, data: docs });
  } catch (err) {
    console.error('listApplications error', err);
    return res.status(500).json({ success: false, message: 'Failed to list applications' });
  }
};

