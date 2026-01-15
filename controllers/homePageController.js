import pageSettingsModel from "../models/pageSettingsModel.js";
import { getImagePath } from "../middleware/imageUpload.js";
import { deleteImage, saveBase64Image } from "../utils/imageUtils.js";
import {
  createOrUpdatePageSettings,
  updatePageHeroImage,
  updatePageBodyImage,
  getPageSettingsByName
} from "./pageSettingsController.js";

// Thin wrappers around PageSettingsController that lock pageName to 'home'

export const getHomeSettings = async (req, res, next) => {
  req.params.pageName = 'home';
  return getPageSettingsByName(req, res, next);
};

export const upsertHomeSettings = async (req, res, next) => {
  // Ensure pageName enforced even if not provided in body
  if (!req.body.pageName && !req.body.data) {
    req.body.pageName = 'home';
  }
  // If FormData used with body.data JSON, inject pageName there as well
  if (req.body.data) {
    try {
      const parsed = JSON.parse(req.body.data);
      if (!parsed.pageName) parsed.pageName = 'home';
      req.body.data = JSON.stringify(parsed);
    } catch (e) {
      // If parsing fails, let downstream handler validate
    }
  }
  if (!req.params) req.params = {};
  req.params.pageName = 'home';
  return createOrUpdatePageSettings(req, res, next);
};

export const upsertHomeHeroImages = async (req, res, next) => {
  // Append or replace hero images for home (respects replaceHeroImages flag in JSON)
  if (!req.params) req.params = {};
  req.params.pageName = 'home';
  return updatePageHeroImage(req, res, next);
};

// Strict endpoint: expects files in field 'images' and per-file metadata array in body.imageMetadata (JSON)
export const saveHomeHeroImagesStrict = async (req, res) => {
  try {
    const pageName = 'home';
    const existing = await pageSettingsModel.findOne({ pageName }) || new pageSettingsModel({ pageName, isActive: true, heroImages: [] });

    // Collect files from expected and legacy field names
    let files = [];
    if (req.files) {
      if (Array.isArray(req.files)) {
        files = req.files.filter(f => ['images','image','heroImage','heroImages'].includes(f.fieldname));
      } else {
        files = [
          ...(req.files.images || []),
          ...(req.files.heroImages || []),
          ...(req.files.heroImage || []),
          ...(req.files.image || [])
        ];
      }
    }

    // Parse metadata array; accept several body keys; allow stringified JSON
    let metaRaw = req.body.imageMetadata || req.body.heroImageMeta || req.body.meta || req.body.metadata;
    if (typeof metaRaw === 'string') {
      try { metaRaw = JSON.parse(metaRaw); } catch { metaRaw = []; }
    }
    const metaArr = Array.isArray(metaRaw) ? metaRaw : [];

    // Determine replace vs append
    const replaceFlag = (req.body.replaceHeroImages === 'true' || req.body.replaceHeroImages === true || req.body.replace === 'true' || req.body.replace === true);

    // Map files to hero image entries using meta by index
    const additions = files.map((file, idx) => {
      const m = metaArr[idx] || {};
      return {
        url: getImagePath('page_settings', file.filename),
        filename: file.filename,
        originalName: file.originalname,
        size: file.size,
        mimetype: file.mimetype,
        title: m.title || { en: '', per: '', ps: '' },
        description: m.description || { en: '', per: '', ps: '' },
        btn1: m.btn1,
        btn2: m.btn2
      };
    });

    // Apply replace/append
    if (replaceFlag) {
      // delete old files when replacing
      if (Array.isArray(existing.heroImages)) {
        existing.heroImages.forEach(img => { const u = typeof img === 'string' ? img : img?.url; if (u) deleteImage(u); });
      }
      existing.heroImages = additions;
    } else {
      existing.heroImages = [...(existing.heroImages || []), ...additions];
    }

    await existing.save();
    return res.status(200).json({ success: true, message: 'Home hero images saved (strict)', count: additions.length, data: existing });
  } catch (e) {
    return res.status(500).json({ success: false, message: 'Failed to save home hero images (strict)', error: e.message });
  }
};

export const upsertHomeBodyImage = async (req, res, next) => {
  if (!req.params) req.params = {};
  req.params.pageName = 'home';
  return updatePageBodyImage(req, res, next);
};

export const deleteHomeSettings = async (req, res) => {
  // Delete ALL home page settings and associated files
  const pageName = 'home';
  const doc = await pageSettingsModel.findOne({ pageName });
  if (!doc) {
    return res.status(200).json({ success: true, message: 'Home settings not found (nothing to delete)', details: { deleted: false } });
  }
  // Delete files
  if (Array.isArray(doc.heroImages)) {
    for (const img of doc.heroImages) {
      const url = typeof img === 'string' ? img : img?.url;
      if (url) deleteImage(url);
    }
  }
  if (doc.bodyImage) {
    const bodyUrl = typeof doc.bodyImage === 'string' ? doc.bodyImage : doc.bodyImage.url;
    if (bodyUrl) deleteImage(bodyUrl);
  }
  await pageSettingsModel.deleteOne({ _id: doc._id });
  return res.status(200).json({ success: true, message: 'Home settings deleted', details: { deleted: true } });
};

// Specific CRUD for hero images on Home page
export const addHomeHeroImages = async (req, res) => {
  const pageName = 'home';
  const existing = await pageSettingsModel.findOne({ pageName }) || new pageSettingsModel({ pageName, isActive: true, heroImages: [] });

  // Support both multipart (req.files.images) and JSON arrays (req.body.heroImages)
  let additions = [];
  if (req.files && (req.files.images || req.files.image || req.files.heroImage)) {
    const files = [ ...(req.files.images || []), ...(req.files.image || []), ...(req.files.heroImage || []) ];
    const meta = Array.isArray(req.body.imageMetadata) ? req.body.imageMetadata : [];
    additions = files.map((file, idx) => ({
      url: getImagePath('home_hero', file.filename),
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
      mimetype: file.mimetype,
      title: meta[idx]?.title || { en: '', per: '', ps: '' },
      description: meta[idx]?.description || { en: '', per: '', ps: '' }
    }));
  } else if (Array.isArray(req.body?.heroImages)) {
    for (const img of req.body.heroImages) {
      if (typeof img === 'string') {
        if (img.startsWith('data:image')) {
          const saved = saveBase64Image('home_hero', img);
          if (saved) additions.push({ url: saved, title: { en: '', per: '', ps: '' }, description: { en: '', per: '', ps: '' } });
        } else {
          additions.push({ url: img, title: { en: '', per: '', ps: '' }, description: { en: '', per: '', ps: '' } });
        }
      } else if (img && typeof img === 'object') {
        const urlVal = img.url;
        let finalUrl = urlVal;
        if (typeof urlVal === 'string' && urlVal.startsWith('data:image')) {
          finalUrl = saveBase64Image('home_hero', urlVal);
        }
        additions.push({
          ...img,
          url: finalUrl || undefined,
          title: img.title || { en: '', per: '', ps: '' },
          description: img.description || { en: '', per: '', ps: '' }
        });
      }
    }
  }

  existing.heroImages = [...(existing.heroImages || []), ...additions];
  await existing.save();
  return res.status(200).json({ success: true, message: 'Hero images added', count: additions.length, data: existing });
};

export const updateHomeHeroImageByIndex = async (req, res) => {
  const idx = parseInt(req.params.index, 10);
  if (Number.isNaN(idx) || idx < 0) return res.status(400).json({ success: false, message: 'Invalid index' });
  const pageName = 'home';
  const doc = await pageSettingsModel.findOne({ pageName });
  if (!doc || !Array.isArray(doc.heroImages) || idx >= doc.heroImages.length) return res.status(404).json({ success: false, message: 'Hero image not found' });

  // Update metadata and/or replace image file
  let updated = { ...(typeof doc.heroImages[idx] === 'object' ? doc.heroImages[idx] : { url: doc.heroImages[idx] }) };
  if (req.files && (req.files.image || req.files.images || req.files.heroImage)) {
    const file = (req.files.image?.[0]) || (req.files.images?.[0]) || (req.files.heroImage?.[0]);
    if (file) {
      const oldUrl = typeof updated === 'string' ? updated : updated.url;
      if (oldUrl) deleteImage(oldUrl);
      updated.url = getImagePath('home_hero', file.filename);
      updated.filename = file.filename;
      updated.originalName = file.originalname;
      updated.size = file.size;
      updated.mimetype = file.mimetype;
    }
  }
  const meta = req.body || {};
  if (meta.title) updated.title = meta.title;
  if (meta.description) updated.description = meta.description;

  doc.heroImages[idx] = updated;
  await doc.save();
  return res.status(200).json({ success: true, message: 'Hero image updated', data: doc });
};

export const deleteHomeHeroImage = async (req, res) => {
  const pageName = 'home';
  const doc = await pageSettingsModel.findOne({ pageName });
  if (!doc || !Array.isArray(doc.heroImages)) return res.status(404).json({ success: false, message: 'Home settings not found' });

  let idx = null;
  if (req.params.index !== undefined) {
    const parsed = parseInt(req.params.index, 10);
    if (!Number.isNaN(parsed)) idx = parsed;
  }
  const matchUrl = req.query.url;

  if (idx === null && !matchUrl) return res.status(400).json({ success: false, message: 'Provide index param or url query to delete' });

  let removed;
  if (idx !== null) {
    if (idx < 0 || idx >= doc.heroImages.length) return res.status(400).json({ success: false, message: 'Index out of range' });
    removed = doc.heroImages.splice(idx, 1)[0];
  } else {
    const currentIndex = doc.heroImages.findIndex(img => (typeof img === 'string' ? img : img?.url) === matchUrl);
    if (currentIndex === -1) return res.status(404).json({ success: false, message: 'Image with specified url not found' });
    removed = doc.heroImages.splice(currentIndex, 1)[0];
  }

  const url = typeof removed === 'string' ? removed : removed?.url;
  if (url) deleteImage(url);

  await doc.save();
  return res.status(200).json({ success: true, message: 'Hero image deleted', data: doc });
};
