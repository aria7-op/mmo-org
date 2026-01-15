import aboutModel from '../models/aboutModel.js';
import mongoose from 'mongoose';
import { uploadSingle, uploadFields, handleUploadError, getImagePath } from '../middleware/imageUpload.js';
import { deleteImage } from '../utils/imageUtils.js';
import { findContentBySlug, getLocalizedText, createSlug } from '../utils/slugUtils.js';

export const getAbout = async (req, res) => {
    try{
        const getAboutData = await aboutModel.findOne().sort({_id: -1});

        // Build absolute URL for logo/image when possible
        const buildFullUrl = (maybePath) => {
            if (!maybePath) return null;
            if (typeof maybePath !== 'string') return null;
            if (maybePath.startsWith('http://') || maybePath.startsWith('https://')) return maybePath;
            if (maybePath.startsWith('/')) return `${req.protocol}://${req.get('host')}${maybePath}`;
            return maybePath;
        };

        let responseData = getAboutData;
        if (getAboutData && typeof getAboutData.toObject === 'function') {
            const obj = getAboutData.toObject();
            // Prefer explicit logo, then imageUrl, then nested image.url
            const candidateLogo = obj.logo || obj.imageUrl || (obj.image && obj.image.url) || null;
            obj.logoUrl = buildFullUrl(candidateLogo);
            responseData = obj;
        }

        res.status(200).json({
            success: true,
            data: responseData,
            message: 'Most recent data fetched successfully'
        });
    } 
    catch(error){
        res.status(500).json({
            success: false,
            message: 'failed to fetch data from database'
        });
    }
};

export const postAbout = async (req, res) => {
    try {
        // Handle image and logo upload
        let imageData = null;
        let logoUrlPath = null;
        // Support both uploadSingle (req.file) and uploadFields (req.files)
        if (req.file) {
            imageData = {
                url: getImagePath('about', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }
        if (req.files) {
            // image field
            if (Array.isArray(req.files.image) && req.files.image[0]) {
                const f = req.files.image[0];
                imageData = {
                    url: getImagePath('about', f.filename),
                    filename: f.filename,
                    originalName: f.originalname,
                    size: f.size,
                    mimetype: f.mimetype
                };
            }
            // logo field
            if (Array.isArray(req.files.logo) && req.files.logo[0]) {
                const lf = req.files.logo[0];
                logoUrlPath = getImagePath('about', lf.filename);
            }
        }

        // Accept either JSON body directly or a 'data' JSON string (for multipart)
        const data = (req.body && typeof req.body === 'object' && !('data' in req.body))
          ? req.body
          : JSON.parse(req.body.data || '{}');

        // Helpers
        const toNumberOr = (v, fallback) => {
            if (v === undefined || v === null || v === '') return fallback;
            const n = Number(v);
            return Number.isFinite(n) ? n : fallback;
        };
        const trimOrUndefined = (v) => {
            if (v === undefined || v === null) return undefined;
            const s = String(v).trim();
            return s.length ? s : undefined;
        };
        const buildMultiLang = (src, minLen = 0, minLenEn = minLen) => {
            const out = {};
            const en = trimOrUndefined(src?.en ?? src);
            const per = trimOrUndefined(src?.per);
            const ps = trimOrUndefined(src?.ps);
            if (en && en.length >= minLenEn) out.en = en;
            if (per && per.length >= minLen) out.per = per;
            if (ps && ps.length >= minLen) out.ps = ps;
            return Object.keys(out).length ? out : undefined;
        };

        // Extract and normalize
        const orgName = buildMultiLang(data.orgName);
        const orgType = buildMultiLang(data.orgType);
        const currentPresident = buildMultiLang(data.currentPresident);
        const presidentMessage = buildMultiLang(data.presidentMessage);
        const location = buildMultiLang(data.location, 2); // enforce min length only when provided
        const country = buildMultiLang(data.country, 2);
        const description = buildMultiLang(data.description, 0, 3); // description.en must be >= 3 if provided

        const yearOfEstablish = trimOrUndefined(data.yearOfEstablish);
        const email = trimOrUndefined(data.email);
        const mobile = trimOrUndefined(data.mobile);
        const status = trimOrUndefined(data.status) || 'active';
        const heroImage = trimOrUndefined(data.heroImage);
        const logo = trimOrUndefined(data.logo);
        const logoUrl = trimOrUndefined(data.logoUrl);
        const imageUrl = trimOrUndefined(data.imageUrl);

        const maleEmp = toNumberOr(data.maleEmp, 0);
        const femaleEmp = toNumberOr(data.femaleEmp, 0);
        const providedTotal = (data.totalEmp !== undefined && data.totalEmp !== null && data.totalEmp !== '') ? Number(data.totalEmp) : undefined;
        const totalEmp = Number.isFinite(providedTotal) ? providedTotal : (maleEmp + femaleEmp);

        const aboutDoc = new aboutModel({
            ...(orgName ? { orgName } : {}),
            ...(orgType ? { orgType } : {}),
            ...(currentPresident ? { currentPresident } : {}),
            ...(presidentMessage ? { presidentMessage } : {}),
            ...(yearOfEstablish ? { yearOfEstablish } : {}),
            ...(location ? { location } : {}),
            ...(country ? { country } : {}),
            ...(email ? { email } : {}),
            ...(mobile ? { mobile } : {}),
            maleEmp,
            femaleEmp,
            totalEmp,
            status,
            logo: logoUrlPath || logo || logoUrl || undefined,
            imageUrl: imageUrl || (imageData ? imageData.url : undefined),
            image: imageData || undefined,
            ...(description ? { description } : {}),
            ...(heroImage ? { heroImage } : {})
        });

        await aboutDoc.save();
        res.status(201).json({
            success: true,
            message: 'row has been added to the database successfully',
            data: aboutDoc
        });
    } catch(err) {
        res.status(500).json({
            success: false,
            message: 'failed to insert row to the database',
            error: err.message
        });
    }
};

export const findAboutOrSearch = async (req, res) => {
  try {
    const { param } = req.params;
    
    // First check if it's a valid MongoDB ObjectId
    if (mongoose.Types.ObjectId.isValid(param)) {
      const aboutById = await aboutModel.findById(param);
      if (aboutById) {
        return res.status(200).json({
          success: true,
          message: 'About information found by ID',
          data: aboutById
        });
      } else {
        // If ID is valid but not found, return immediately
        return res.status(404).json({
          success: false,
          message: 'About information not found with the provided ID',
        });
      }
    }

    // Try to find by slug first (using orgName as the main field)
    try {
      const aboutBySlug = await findContentBySlug(aboutModel, param, 'orgName');
      
      if (aboutBySlug) {
        return res.status(200).json({
          success: true,
          message: 'About information found by slug',
          data: aboutBySlug
        });
      }
    } catch (slugError) {
      console.log('Slug search error:', slugError);
      // Continue to regular search if slug search fails
    }

    const escapedParam = param.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const searchRegex = new RegExp(escapedParam, 'i');

    const textSearchQuery = {
      $or: [
        { orgName: { $regex: searchRegex } },
        { orgType: { $regex: searchRegex } },
        { currentPresident: { $regex: searchRegex } },
        { yearOfEstablish: { $regex: searchRegex } },
        { location: { $regex: searchRegex } },
        { country: { $regex: searchRegex } },
        { email: { $regex: searchRegex } },
        { mobile: { $regex: searchRegex } },
        { status: { $regex: searchRegex } },
        { logo: { $regex: searchRegex } },
        { imageUrl: { $regex: searchRegex } }
      ]
    };

    const numericSearchQuery = {};
    if (!isNaN(param)) {
      const numericValue = Number(param);
      numericSearchQuery.$or = [
        { maleEmp: numericValue },
        { femaleEmp: numericValue },
        { totalEmp: numericValue }
      ];
    }

    let finalQuery = {};
    
    if (Object.keys(textSearchQuery.$or).length > 0 && Object.keys(numericSearchQuery).length > 0) {
      finalQuery = {
        $or: [
          textSearchQuery,
          numericSearchQuery
        ]
      };
    } else if (Object.keys(textSearchQuery.$or).length > 0) {
      finalQuery = textSearchQuery;
    } else if (Object.keys(numericSearchQuery).length > 0) {
      finalQuery = numericSearchQuery;
    }

    if (Object.keys(finalQuery).length === 0) {
      return res.status(404).json({
        success: false,
        message: `No results found for "${param}".`,
      });
    }

    const searchResults = await aboutModel.find(finalQuery);

    if (searchResults.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No results found for "${param}". Please check your search term.`,
      });
    }

    res.status(200).json({
      success: true,
      message: `Search results for "${param}"`,
      count: searchResults.length,
      data: searchResults,
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'An error occurred during the request',
      error: err.message,
    });
  }
};

export const updateAbout = async (req, res) => {
    try {
        const {id} = req.params;
        
        console.log('Update About - ID:', id);
        console.log('Update About - Body:', req.body);
        console.log('Update About - File:', req.file);
        
        // Validate ID
        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'About ID is required'
            });
        }
        
        // Get existing data to check for old image
        const existingData = await aboutModel.findById(id);
        if (!existingData) {
            return res.status(404).json({
                success: false,
                message: 'About data not found for update'
            });
        }

        // Handle image and logo upload
        let imageData = null;
        let logoUrlPath = null;
        if (req.file) {
            console.log('Processing image upload:', req.file.filename);
            if (existingData.image && existingData.image.url) {
                deleteImage(existingData.image.url);
            }
            imageData = {
                url: getImagePath('about', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }
        if (req.files) {
            if (Array.isArray(req.files.image) && req.files.image[0]) {
                const f = req.files.image[0];
                if (existingData.image && existingData.image.url) {
                    deleteImage(existingData.image.url);
                }
                imageData = {
                    url: getImagePath('about', f.filename),
                    filename: f.filename,
                    originalName: f.originalname,
                    size: f.size,
                    mimetype: f.mimetype
                };
            }
            if (Array.isArray(req.files.logo) && req.files.logo[0]) {
                const lf = req.files.logo[0];
                logoUrlPath = getImagePath('about', lf.filename);
            }
        }

        // Parse the JSON data
        const data = (req.body && typeof req.body === 'object' && !('data' in req.body))
          ? req.body
          : JSON.parse(req.body.data || '{}');
        const updateRow = data || {};
        
        // Handle multi-language data
        if (updateRow.orgName) {
            updateRow.orgName = {
                en: updateRow.orgName?.en || (typeof updateRow.orgName === 'string' ? updateRow.orgName : '') || '',
                per: updateRow.orgName?.per || '',
                ps: updateRow.orgName?.ps || ''
            };
        }
        if (updateRow.orgType) {
            updateRow.orgType = {
                en: updateRow.orgType?.en || (typeof updateRow.orgType === 'string' ? updateRow.orgType : '') || '',
                per: updateRow.orgType?.per || '',
                ps: updateRow.orgType?.ps || ''
            };
        }
        if (updateRow.currentPresident) {
            updateRow.currentPresident = {
                en: updateRow.currentPresident?.en || (typeof updateRow.currentPresident === 'string' ? updateRow.currentPresident : '') || '',
                per: updateRow.currentPresident?.per || '',
                ps: updateRow.currentPresident?.ps || ''
            };
        }
        if (updateRow.presidentMessage) {
            updateRow.presidentMessage = {
                en: updateRow.presidentMessage?.en || (typeof updateRow.presidentMessage === 'string' ? updateRow.presidentMessage : '') || '',
                per: updateRow.presidentMessage?.per || '',
                ps: updateRow.presidentMessage?.ps || ''
            };
        }
        if (updateRow.location) {
            updateRow.location = {
                en: updateRow.location?.en || (typeof updateRow.location === 'string' ? updateRow.location : '') || '',
                per: updateRow.location?.per || '',
                ps: updateRow.location?.ps || ''
            };
        }
        if (updateRow.description) {
            updateRow.description = {
                en: updateRow.description?.en || (typeof updateRow.description === 'string' ? updateRow.description : '') || '',
                per: updateRow.description?.per || '',
                ps: updateRow.description?.ps || ''
            };
        }
        
        // Numeric updates and totals (keep existing if not provided)
        const existingMale = typeof existingData.maleEmp === 'number' ? existingData.maleEmp : 0;
        const existingFemale = typeof existingData.femaleEmp === 'number' ? existingData.femaleEmp : 0;
        const toNumberOr = (v, fb) => { if (v === undefined || v === null || v === '') return fb; const n = Number(v); return Number.isFinite(n) ? n : fb; };
        const trimOrUndefined = (v) => { if (v === undefined || v === null) return undefined; const s = String(v).trim(); return s.length ? s : undefined; };
        const maleEmp = toNumberOr(data.maleEmp, existingMale);
        const femaleEmp = toNumberOr(data.femaleEmp, existingFemale);
        const providedTotal = (data.totalEmp !== undefined && data.totalEmp !== null && data.totalEmp !== '') ? Number(data.totalEmp) : undefined;
        const totalEmp = Number.isFinite(providedTotal) ? providedTotal : (maleEmp + femaleEmp);
        updateRow.maleEmp = maleEmp;
        updateRow.femaleEmp = femaleEmp;
        updateRow.totalEmp = totalEmp;
        const status = trimOrUndefined(data.status);
        if (status !== undefined) updateRow.status = status;

        // Update image data if new image was uploaded
        if (imageData) {
            updateRow.image = imageData;
            updateRow.imageUrl = imageData.url;
        }
        // Update logo if uploaded
        if (logoUrlPath) {
            updateRow.logo = logoUrlPath;
        }
        // Map logoUrl and imageUrl from JSON body when provided
        if ('logoUrl' in data) {
            const lu = trimOrUndefined(data.logoUrl);
            if (lu) updateRow.logo = lu; else updateRow.logo = '';
        }
        if ('imageUrl' in data) {
            const iu = trimOrUndefined(data.imageUrl);
            if (iu) updateRow.imageUrl = iu; else updateRow.imageUrl = '';
        }

        // Remove empty fields to avoid validation errors
        if (updateRow.logo === '' || updateRow.logo === null || updateRow.logo === undefined) {
            delete updateRow.logo;
        }
        if (updateRow.imageUrl === '' || updateRow.imageUrl === null || updateRow.imageUrl === undefined) {
            delete updateRow.imageUrl;
        }

        console.log('Updating with data:', updateRow);
        const updateData = await aboutModel.findByIdAndUpdate(id, updateRow, { new: true, runValidators: true });

        console.log('Update successful:', updateData);
        // Normalize response to include logoUrl like GET
        const buildFullUrl = (maybePath) => {
            if (!maybePath) return null;
            if (typeof maybePath !== 'string') return null;
            if (maybePath.startsWith('http://') || maybePath.startsWith('https://')) return maybePath;
            if (maybePath.startsWith('/')) return `${req.protocol}://${req.get('host')}${maybePath}`;
            return maybePath;
        };
        let responseData = updateData;
        if (updateData && typeof updateData.toObject === 'function') {
            const obj = updateData.toObject();
            const candidateLogo = obj.logo || obj.imageUrl || (obj.image && obj.image.url) || null;
            obj.logoUrl = buildFullUrl(candidateLogo);
            responseData = obj;
        }
        res.status(200).json({
            success: true,
            data: responseData,
            message: 'Data has been updated successfully'
        });

    }
    catch(err)
    {
        console.error('Update About Error:', err);
        res.status(500).json({
            success: false,
            message: 'Failed to update your record',
            error: err.message
        });
    }
};

export const deleteAbout = async (req, res) => {
    try {
        const {id} = req.params;
        
        // Get existing data to check for image
        const existingData = await aboutModel.findById(id);
        if (!existingData) {
            return res.status(404).json({
                success: false,
                message: 'About data not found for deletion'
            });
        }

        // Delete associated image if it exists
        if (existingData.image && existingData.image.url) {
            deleteImage(existingData.image.url);
        }

        const deleteData = await aboutModel.findByIdAndDelete(id);

        res.status(200).json({
            success: true,
            data: deleteData,
            message: 'Data has been deleted successfully'
        });

    }
    catch(err)
    {
        res.status(500).json({
            success: false,
            message: 'Failed to delete your record',
            error: err.message
        });
    }
};

// Export upload middleware for this controller
// Allow both 'image' and 'logo' uploads for about
export const uploadAboutImage = uploadFields([
    { name: 'image', maxCount: 1 },
    { name: 'logo', maxCount: 1 }
], 'about', true);
export const handleAboutUploadError = handleUploadError;

// Update the most recent About document without specifying an ID
export const updateLatestAbout = async (req, res) => {
    try {
        // Find the most recent About document
        const existingData = await aboutModel.findOne().sort({ _id: -1 });
        if (!existingData) {
            return res.status(404).json({
                success: false,
                message: 'About data not found for update'
            });
        }

        // Handle image and logo upload (same logic as updateAbout)
        let imageData = null;
        let logoUrlPath = null;
        if (req.file) {
            if (existingData.image && existingData.image.url) {
                deleteImage(existingData.image.url);
            }
            imageData = {
                url: getImagePath('about', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }
        if (req.files) {
            if (Array.isArray(req.files.image) && req.files.image[0]) {
                const f = req.files.image[0];
                if (existingData.image && existingData.image.url) {
                    deleteImage(existingData.image.url);
                }
                imageData = {
                    url: getImagePath('about', f.filename),
                    filename: f.filename,
                    originalName: f.originalname,
                    size: f.size,
                    mimetype: f.mimetype
                };
            }
            if (Array.isArray(req.files.logo) && req.files.logo[0]) {
                const lf = req.files.logo[0];
                logoUrlPath = getImagePath('about', lf.filename);
            }
        }

        // Parse body: accept either raw JSON or multipart 'data'
        const data = (req.body && typeof req.body === 'object' && !('data' in req.body))
          ? req.body
          : JSON.parse(req.body.data || '{}');
        const updateRow = data || {};

        // Normalize multi-language fields
        if (updateRow.orgName) {
            updateRow.orgName = {
                en: updateRow.orgName?.en || (typeof updateRow.orgName === 'string' ? updateRow.orgName : '') || '',
                per: updateRow.orgName?.per || '',
                ps: updateRow.orgName?.ps || ''
            };
        }
        if (updateRow.orgType) {
            updateRow.orgType = {
                en: updateRow.orgType?.en || (typeof updateRow.orgType === 'string' ? updateRow.orgType : '') || '',
                per: updateRow.orgType?.per || '',
                ps: updateRow.orgType?.ps || ''
            };
        }
        if (updateRow.currentPresident) {
            updateRow.currentPresident = {
                en: updateRow.currentPresident?.en || (typeof updateRow.currentPresident === 'string' ? updateRow.currentPresident : '') || '',
                per: updateRow.currentPresident?.per || '',
                ps: updateRow.currentPresident?.ps || ''
            };
        }
        if (updateRow.presidentMessage) {
            updateRow.presidentMessage = {
                en: updateRow.presidentMessage?.en || (typeof updateRow.presidentMessage === 'string' ? updateRow.presidentMessage : '') || '',
                per: updateRow.presidentMessage?.per || '',
                ps: updateRow.presidentMessage?.ps || ''
            };
        }
        if (updateRow.location) {
            updateRow.location = {
                en: updateRow.location?.en || (typeof updateRow.location === 'string' ? updateRow.location : '') || '',
                per: updateRow.location?.per || '',
                ps: updateRow.location?.ps || ''
            };
        }
        if (updateRow.description) {
            updateRow.description = {
                en: updateRow.description?.en || (typeof updateRow.description === 'string' ? updateRow.description : '') || '',
                per: updateRow.description?.per || '',
                ps: updateRow.description?.ps || ''
            };
        }

        // Numbers and totals (mirror POST behavior)
        const toNumberOr = (v, fb) => { if (v === undefined || v === null || v === '') return fb; const n = Number(v); return Number.isFinite(n) ? n : fb; };
        const trimOrUndefined = (v) => { if (v === undefined || v === null) return undefined; const s = String(v).trim(); return s.length ? s : undefined; };
        const existingMale = typeof existingData.maleEmp === 'number' ? existingData.maleEmp : 0;
        const existingFemale = typeof existingData.femaleEmp === 'number' ? existingData.femaleEmp : 0;
        const maleEmp = toNumberOr(data.maleEmp, existingMale);
        const femaleEmp = toNumberOr(data.femaleEmp, existingFemale);
        const providedTotal = (data.totalEmp !== undefined && data.totalEmp !== null && data.totalEmp !== '') ? Number(data.totalEmp) : undefined;
        const totalEmp = Number.isFinite(providedTotal) ? providedTotal : (maleEmp + femaleEmp);
        updateRow.maleEmp = maleEmp;
        updateRow.femaleEmp = femaleEmp;
        updateRow.totalEmp = totalEmp;
        const status = trimOrUndefined(data.status);
        if (status !== undefined) updateRow.status = status;

        // Apply uploaded media
        if (imageData) {
            updateRow.image = imageData;
            updateRow.imageUrl = imageData.url;
        }
        if (logoUrlPath) {
            updateRow.logo = logoUrlPath;
        }
        // Map logoUrl and imageUrl from JSON body when provided
        if ('logoUrl' in data) {
            const lu = trimOrUndefined(data.logoUrl);
            if (lu) updateRow.logo = lu; else updateRow.logo = '';
        }
        if ('imageUrl' in data) {
            const iu = trimOrUndefined(data.imageUrl);
            if (iu) updateRow.imageUrl = iu; else updateRow.imageUrl = '';
        }

        // Remove empty fields
        if (updateRow.logo === '' || updateRow.logo === null || updateRow.logo === undefined) {
            delete updateRow.logo;
        }
        if (updateRow.imageUrl === '' || updateRow.imageUrl === null || updateRow.imageUrl === undefined) {
            delete updateRow.imageUrl;
        }

        const updated = await aboutModel.findByIdAndUpdate(existingData._id, updateRow, { new: true, runValidators: true });

        // Normalize response to include logoUrl like GET
        const buildFullUrl = (maybePath) => {
            if (!maybePath) return null;
            if (typeof maybePath !== 'string') return null;
            if (maybePath.startsWith('http://') || maybePath.startsWith('https://')) return maybePath;
            if (maybePath.startsWith('/')) return `${req.protocol}://${req.get('host')}${maybePath}`;
            return maybePath;
        };
        let responseData = updated;
        if (updated && typeof updated.toObject === 'function') {
            const obj = updated.toObject();
            const candidateLogo = obj.logo || obj.imageUrl || (obj.image && obj.image.url) || null;
            obj.logoUrl = buildFullUrl(candidateLogo);
            responseData = obj;
        }
        return res.status(200).json({
            success: true,
            data: responseData,
            message: 'About updated successfully'
        });
    } catch (err) {
        console.error('Update Latest About Error:', err);
        return res.status(500).json({
            success: false,
            message: 'Failed to update About',
            error: err.message
        });
    }
};
