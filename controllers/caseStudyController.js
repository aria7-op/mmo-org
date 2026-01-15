import CaseStudy from '../models/caseStudyModel.js';
import { getImagePath } from '../middleware/imageUpload.js';

// Helper to make absolute URLs using BACKEND_URL
const makeAbsoluteUrl = (url) => {
  if (!url) return url;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const baseUrl = process.env.BACKEND_URL || 'https://backend.mmo.org.af';
  return url.startsWith('/') ? `${baseUrl}${url}` : `${baseUrl}/${url}`;
};

// Normalize legacy paths (hyphen to underscore)
const normalizeImagePath = (url) => {
  if (!url || typeof url !== 'string') return url;
  return url.replace('/includes/images/case-studies/', '/includes/images/case_studies/');
};

// Transform response images
const transformCaseStudyImages = (study) => {
  if (!study) return study;
  const transformed = study.toObject ? study.toObject({ virtuals: true }) : study;

  if (transformed.images && Array.isArray(transformed.images)) {
    transformed.images = transformed.images.map((img) => {
      if (img && img.url) {
        const normalized = normalizeImagePath(img.url);
        return { ...img, url: makeAbsoluteUrl(normalized) };
      }
      return img;
    });
  }

  if (transformed.image && transformed.image.url) {
    transformed.image.url = makeAbsoluteUrl(normalizeImagePath(transformed.image.url));
  }

  return transformed;
};

export const getCaseStudies = async (req, res) => {
  try {
    const studies = await CaseStudy.find().populate('program focusArea province').sort({ date: -1 });
    const transformed = studies.map(transformCaseStudyImages);
    res.status(200).json({ success: true, data: transformed });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch case studies' });
  }
};

export const getCaseStudy = async (req, res) => {
  try {
    const study = await CaseStudy.findById(req.params.id).populate('program focusArea province');
    if (!study) return res.status(404).json({ success: false, message: 'Case study not found' });
    const transformed = transformCaseStudyImages(study);
    res.status(200).json({ success: true, data: transformed });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch case study' });
  }
};

export const createCaseStudy = async (req, res) => {
  try {
    // Parse data sent via multipart/form-data
    let data = {};
    if (req.body && req.body.data) {
      try {
        data = JSON.parse(req.body.data);
      } catch (e) {
        return res.status(400).json({ success: false, message: 'Invalid case study data format' });
      }
    } else if (req.body && Object.keys(req.body).length > 0) {
      // In case JSON body was sent directly
      data = req.body;
    }

    // Collect image if uploaded
    if (req.file) {
      if (!data.images) data.images = [];
      data.images.push({
        url: getImagePath('case_studies', req.file.filename),
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
      });
    }

    // Normalize multilingual helper
    const toStr = (v) => {
      if (typeof v === 'string') return v.trim();
      if (v && typeof v === 'object') return (typeof v.en === 'string' && v.en.trim()) ? v.en.trim() : '';
      return '';
    };
    const ml = (obj, fallback = '') => ({
      en: toStr(obj) || fallback,
      per: (obj && typeof obj === 'object' && typeof obj.per === 'string') ? obj.per : '',
      ps: (obj && typeof obj === 'object' && typeof obj.ps === 'string') ? obj.ps : '',
    });

    // Map incoming fields (content -> description) and ensure required fields
    const titleML = ml(data.title);
    const descriptionML = ml(data.description || data.content);
    const challengeML = ml(data.challenge, toStr(data.content));
    const solutionML = ml(data.solution, toStr(data.content));
    const resultsML = ml(data.results, toStr(data.content));

    if (!titleML.en || !descriptionML.en || !challengeML.en || !solutionML.en || !resultsML.en) {
      return res.status(400).json({ success: false, message: 'Missing required fields: title, description, challenge, solution, results (English)' });
    }

    const doc = {
      title: titleML,
      description: descriptionML,
      challenge: challengeML,
      solution: solutionML,
      results: resultsML,
      program: data.program || undefined,
      focusArea: data.focusArea || undefined,
      province: data.province || undefined,
      images: data.images || [],
      date: data.date ? new Date(data.date) : undefined,
      featured: typeof data.featured === 'boolean' ? data.featured : undefined,
      documents: data.documents || [],
    };

    const study = new CaseStudy(doc);
    await study.save();
    const transformed = transformCaseStudyImages(study);
    res.status(201).json({ success: true, data: transformed });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const validationErrors = Object.keys(error.errors || {}).map((key) => ({
        field: key,
        message: error.errors[key].message,
      }));
      return res.status(400).json({ success: false, message: 'Validation failed', errors: validationErrors });
    }
    res.status(500).json({ success: false, message: 'Failed to create case study' });
  }
};

export const updateCaseStudy = async (req, res) => {
  try {
    let data = {};
    if (req.body && req.body.data) {
      try {
        data = JSON.parse(req.body.data);
      } catch (e) {
        return res.status(400).json({ success: false, message: 'Invalid case study data format' });
      }
    } else if (req.body && Object.keys(req.body).length > 0) {
      data = req.body;
    }

    if (req.file) {
      if (!data.images) data.images = [];
      data.images.push({
        url: getImagePath('case_studies', req.file.filename),
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
      });
    }

    const study = await CaseStudy.findByIdAndUpdate(req.params.id, data, { new: true });
    if (!study) return res.status(404).json({ success: false, message: 'Case study not found' });
    const transformed = transformCaseStudyImages(study);
    res.status(200).json({ success: true, data: transformed });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const validationErrors = Object.keys(error.errors || {}).map((key) => ({
        field: key,
        message: error.errors[key].message,
      }));
      return res.status(400).json({ success: false, message: 'Validation failed', errors: validationErrors });
    }
    res.status(500).json({ success: false, message: 'Failed to update case study' });
  }
};

export const deleteCaseStudy = async (req, res) => {
  try {
    const study = await CaseStudy.findByIdAndDelete(req.params.id);
    if (!study) return res.status(404).json({ success: false, message: 'Case study not found' });
    res.status(200).json({ success: true, message: 'Case study deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete case study' });
  }
};
