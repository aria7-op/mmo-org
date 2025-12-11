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

        const data = JSON.parse(req.body.data || '{}');
        const {orgName, orgType, currentPresident, presidentMessage, yearOfEstablish, location, country, email, mobile, maleEmp, femaleEmp, totalEmp = maleEmp + femaleEmp, status, logo, imageUrl, description, heroImage} = data;
        
        // Handle multi-language data
        const multiLangOrgName = {
            en: orgName?.en || orgName || '',
            per: orgName?.per || '',
            ps: orgName?.ps || ''
        };
        
        const multiLangOrgType = {
            en: orgType?.en || orgType || '',
            per: orgType?.per || '',
            ps: orgType?.ps || ''
        };
        
        const multiLangCurrentPresident = {
            en: currentPresident?.en || currentPresident || '',
            per: currentPresident?.per || '',
            ps: currentPresident?.ps || ''
        };
        
        const multiLangPresidentMessage = {
            en: presidentMessage?.en || presidentMessage || '',
            per: presidentMessage?.per || '',
            ps: presidentMessage?.ps || ''
        };
        
        const multiLangLocation = {
            en: location?.en || location || '',
            per: location?.per || '',
            ps: location?.ps || ''
        };
        
        const multiLangDescription = {
            en: description?.en || description || '',
            per: description?.per || '',
            ps: description?.ps || ''
        };
        
        const multiLangCountry = {
            en: country?.en || country || '',
            per: country?.per || '',
            ps: country?.ps || ''
        };
        
        const aboutInfo = new aboutModel({
        orgName: multiLangOrgName,
        orgType: multiLangOrgType,
        currentPresident: multiLangCurrentPresident,
        presidentMessage: multiLangPresidentMessage,
        yearOfEstablish: yearOfEstablish,
        location: multiLangLocation,
        country: multiLangCountry,
        email: email,
        mobile: mobile,
        maleEmp: maleEmp,
        femaleEmp: femaleEmp,
        totalEmp: totalEmp,
        status: status || 'active',
        logo: logoUrlPath || logo || undefined,
        imageUrl: imageUrl || (imageData ? imageData.url : undefined),
        image: imageData,
        description: multiLangDescription,
        heroImage: heroImage
    });

    await aboutInfo.save();
    res.status(201).json({
        success: true,
        message: 'row has been added to the database successfully'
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
        const data = JSON.parse(req.body.data || '{}');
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
        
        // Update image data if new image was uploaded
        if (imageData) {
            updateRow.image = imageData;
            updateRow.imageUrl = imageData.url;
        }
        // Update logo if uploaded
        if (logoUrlPath) {
            updateRow.logo = logoUrlPath;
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
        res.status(200).json({
            success: true,
            data: updateData,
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
