import teamMemberModel from '../models/teamMemberModel.js';
import mongoose from 'mongoose';
import { uploadSingle, handleUploadError, getImagePath, uploadFields, setCollectionName, deleteImageFile } from '../middleware/imageUpload.js';
import upload from '../middleware/imageUpload.js';
import { deleteImage } from '../utils/imageUtils.js';
import { findContentBySlug, getLocalizedText, createSlug } from '../utils/slugUtils.js';

// Helper function to transform relative image URLs to full URLs
const makeAbsoluteUrl = (url) => {
    if (!url) return url;
    if (url.startsWith('http://') || url.startsWith('https://')) {
        return url;
    }
    // Get base URL from environment or use default
    const baseUrl = process.env.BACKEND_URL || 'https://backend.mmo.org.af';
    return url.startsWith('/') ? `${baseUrl}${url}` : `${baseUrl}/${url}`;
};

// Transform team member image URLs in response
const transformTeamMemberImages = (member) => {
    if (!member) return member;
    
    const transformed = member.toObject ? member.toObject({ virtuals: true }) : member;
    
    // Transform image.url if it exists
    if (transformed.image && transformed.image.url) {
        transformed.image = {
            ...transformed.image,
            url: makeAbsoluteUrl(transformed.image.url)
        };
    }
    
    // Transform imageUrl if it exists
    if (transformed.imageUrl) {
        transformed.imageUrl = makeAbsoluteUrl(transformed.imageUrl);
    }
    
    // Transform heroImage if it exists
    if (transformed.heroImage) {
        transformed.heroImage = makeAbsoluteUrl(transformed.heroImage);
    }
    
    return transformed;
};

export const getTeamMembers = async (req, res) => {
    try {
        const { department, featured, active, role, position, search, sortBy = 'order', sortOrder = 'asc' } = req.query;
        
        let query = {};
        
        // Filter by department
        if (department && department !== 'all') {
            query.department = department;
        }
        
        // Filter by role (for Board Directors, Executive Team, etc.)
        if (role && role !== 'all') {
            query.role = role;
        }
        
        // Filter by position (supports multilingual position filtering)
        if (position && position !== 'all') {
            query.$or = [
                { 'position.en': position },
                { 'position.per': position },
                { 'position.ps': position }
            ];
        }
        
        // Filter by featured status
        if (featured !== undefined) {
            query.featured = featured === 'true';
        }
        
        // Filter by active status
        if (active !== undefined) {
            query.active = active === 'true';
        }
        
        // Search functionality
        if (search) {
            const searchQuery = {
                $or: [
                    { 'name.en': { $regex: search, $options: 'i' } },
                    { 'name.per': { $regex: search, $options: 'i' } },
                    { 'name.ps': { $regex: search, $options: 'i' } },
                    { 'position.en': { $regex: search, $options: 'i' } },
                    { 'position.per': { $regex: search, $options: 'i' } },
                    { 'position.ps': { $regex: search, $options: 'i' } },
                    { 'department.en': { $regex: search, $options: 'i' } },
                    { 'department.per': { $regex: search, $options: 'i' } },
                    { 'department.ps': { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
                ]
            };
            
            // Combine search with existing query
            if (query.$or) {
                // If position filter exists, combine with search
                query = {
                    ...query,
                    $and: [
                        { $or: query.$or },
                        searchQuery
                    ]
                };
                delete query.$or;
            } else {
                query = { ...query, ...searchQuery };
            }
        }
        
        // Sort options
        const sortOptions = {};
        if (sortBy === 'name') {
            sortOptions.name = sortOrder === 'desc' ? -1 : 1;
        } else if (sortBy === 'position') {
            sortOptions.position = sortOrder === 'desc' ? -1 : 1;
        } else if (sortBy === 'department') {
            sortOptions.department = sortOrder === 'desc' ? -1 : 1;
        } else if (sortBy === 'order') {
            sortOptions.order = sortOrder === 'desc' ? -1 : 1;
        } else {
            sortOptions.createdAt = sortOrder === 'desc' ? -1 : 1;
        }
        
        const teamMembers = await teamMemberModel.find(query).sort(sortOptions);
        
        // Transform image URLs to full URLs
        const transformedMembers = teamMembers.map(transformTeamMemberImages);
        
        res.status(200).json({
            success: true,
            data: transformedMembers,
            message: 'Team members fetched successfully',
            count: transformedMembers.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch team members',
            error: error.message
        });
    }
};

export const getTeamMemberById = async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid team member ID'
            });
        }
        
        const teamMember = await teamMemberModel.findById(id);
        
        if (!teamMember) {
            return res.status(404).json({
                success: false,
                message: 'Team member not found'
            });
        }
        
        const transformed = transformTeamMemberImages(teamMember);
        
        res.status(200).json({
            success: true,
            data: transformed,
            message: 'Team member fetched successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch team member',
            error: error.message
        });
    }
};

// Find team member by slug or search
export const findTeamMemberOrSearch = async (req, res) => {
  try {
    const { param } = req.params;
    console.log('Searching for team member with param:', param);
    
    // First check if it's a valid MongoDB ObjectId
    if (mongoose.Types.ObjectId.isValid(param)) {
      console.log('Param is valid ObjectId, searching by ID');
      const teamMemberById = await teamMemberModel.findById(param);
      if (teamMemberById) {
        return res.status(200).json({
          success: true,
          message: 'Team member found by ID',
          data: teamMemberById
        });
      } else {
        return res.status(404).json({
          success: false,
          message: 'Team member not found with the provided ID',
        });
      }
    }

    // Try to find by slug first - search across all language fields
    try {
      console.log('Trying slug search for:', param);
      
      // Use the utility function which properly handles slug matching across all languages
      const teamMemberBySlug = await findContentBySlug(teamMemberModel, param, 'name');
      
      if (teamMemberBySlug) {
        console.log('Found team member by slug:', teamMemberBySlug.name);
        return res.status(200).json({
          success: true,
          message: 'Team member found by slug',
          data: teamMemberBySlug
        });
      } else {
        console.log('No team member found by slug');
      }
    } catch (slugError) {
      console.log('Slug search error:', slugError);
      // Continue to regular search if slug search fails
    }

    // Debug: Check what team members exist in the database
    const allTeamMembers = await teamMemberModel.find({});
    console.log('Total team members in database:', allTeamMembers.length);
    if (allTeamMembers.length > 0) {
      console.log('Sample team member names:', allTeamMembers.map(tm => ({
        id: tm._id,
        name: tm.name,
        slug_en: createSlug(tm.name.en),
        slug_per: createSlug(tm.name.per),
        slug_ps: createSlug(tm.name.ps)
      })));
    }

    // Text search across multiple fields in all languages
    const escapedParam = param.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const searchRegex = new RegExp(escapedParam, 'i');
    console.log('Searching with regex:', searchRegex);

    const textSearchQuery = {
      $or: [
        // Search in name fields across all languages
        { 'name.en': { $regex: searchRegex } },
        { 'name.per': { $regex: searchRegex } },
        { 'name.ps': { $regex: searchRegex } },
        // Search in position fields across all languages
        { 'position.en': { $regex: searchRegex } },
        { 'position.per': { $regex: searchRegex } },
        { 'position.ps': { $regex: searchRegex } },
        // Search in department fields across all languages
        { 'department.en': { $regex: searchRegex } },
        { 'department.per': { $regex: searchRegex } },
        { 'department.ps': { $regex: searchRegex } },
        // Search in other fields
        { email: { $regex: searchRegex } }
      ]
    };

    const searchResults = await teamMemberModel.find(textSearchQuery).sort({ order: 1, createdAt: -1 });
    console.log('Text search results count:', searchResults.length);

    if (searchResults.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No results found for "${param}". Please check your search term.`,
      });
    }

    // Transform image URLs to full URLs
    const transformedResults = searchResults.map(transformTeamMemberImages);

    res.status(200).json({
      success: true,
      message: `Search results for "${param}"`,
      count: transformedResults.length,
      data: transformedResults,
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'An error occurred during the request',
      error: err.message,
    });
  }
};

export const createTeamMember = async (req, res) => {
    try {
        // Parse the data from FormData
        let teamMemberData = {};
        if (req.body.data) {
            try {
                teamMemberData = JSON.parse(req.body.data);
            } catch (error) {
                console.error('Error parsing team member data:', error);
                return res.status(400).json({
                    success: false,
                    message: 'Invalid team member data format'
                });
            }
        }

        // Handle image upload - support files from upload.any() (req.files array)
        let imageData = null;
        let uploadedFile = null;
        
        // Check req.files first (from upload.any())
        if (req.files && req.files.length > 0) {
            // upload.any() puts all files in req.files as an array
            uploadedFile = req.files[0];
        }
        // Fallback to req.file for backward compatibility
        else if (req.file) {
            uploadedFile = req.file;
        }
        
        if (uploadedFile) {
            imageData = {
                url: getImagePath('team', uploadedFile.filename),
                filename: uploadedFile.filename,
                originalName: uploadedFile.originalname,
                size: uploadedFile.size,
                mimetype: uploadedFile.mimetype
            };
        }

        const {
            name,
            position,
            department,
            email,
            phone,
            bio,
            imageUrl,
            featured = false,
            order = 1,
            active = true,
            heroImage
        } = teamMemberData;

        // Handle multi-language data
        // Helper function to safely extract multilingual values
        const getMultiLangValue = (field, fieldName, dataObj = {}) => {
            // Check for flattened format first (e.g., 'name.en')
            if (fieldName && (dataObj[`${fieldName}.en`] !== undefined || dataObj[`${fieldName}.per`] !== undefined || dataObj[`${fieldName}.ps`] !== undefined)) {
                return {
                    en: dataObj[`${fieldName}.en`] || '',
                    per: dataObj[`${fieldName}.per`] || '',
                    ps: dataObj[`${fieldName}.ps`] || ''
        };
            }
            // Check if already a multilingual object
            if (field && typeof field === 'object' && (field.en !== undefined || field.per !== undefined || field.ps !== undefined)) {
                return {
                    en: field.en || '',
                    per: field.per || '',
                    ps: field.ps || ''
                };
            } else {
                // String or other type - use for 'en', leave others empty
                return {
                    en: typeof field === 'string' ? field : (field?.en || ''),
                    per: field?.per || '',
                    ps: field?.ps || ''
                };
            }
        };
        
        const multiLangName = getMultiLangValue(name, 'name', teamMemberData);
        const multiLangPosition = getMultiLangValue(position, 'position', teamMemberData);
        const multiLangDepartment = getMultiLangValue(department, 'department', teamMemberData);
        const multiLangBio = getMultiLangValue(bio, 'bio', teamMemberData);

        // Check if email already exists
        const existingMember = await teamMemberModel.findOne({ email });
        if (existingMember) {
            return res.status(400).json({
                success: false,
                message: 'Team member with this email already exists'
            });
        }

        const teamMember = new teamMemberModel({
            name: multiLangName,
            position: multiLangPosition,
            department: multiLangDepartment,
            email,
            phone,
            bio: multiLangBio,
            image: imageData,
            imageUrl: imageUrl || (imageData ? imageData.url : null),
            featured: featured === 'true' || featured === true,
            order: parseInt(order) || 1,
            active: active === 'true' || active === true,
            heroImage: heroImage
        });

        await teamMember.save();

        const transformed = transformTeamMemberImages(teamMember);

        res.status(201).json({
            success: true,
            data: transformed,
            message: 'Team member created successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to create team member',
            error: error.message
        });
    }
};

export const updateTeamMember = async (req, res) => {
    try {
        const { id } = req.params;
        
        console.log('Update Team Member - ID:', id);
        console.log('Update Team Member - Body:', req.body);
        console.log('Update Team Member - File:', req.file);
        
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid team member ID'
            });
        }
        
        // Get existing data to check for old image
        const existingMember = await teamMemberModel.findById(id);
        if (!existingMember) {
            return res.status(404).json({
                success: false,
                message: 'Team member not found'
            });
        }

        // Handle image upload - support files from upload.any() (req.files array)
        let imageData = null;
        let uploadedFile = null;
        
        // Check req.files first (from upload.any())
        if (req.files && req.files.length > 0) {
            // upload.any() puts all files in req.files as an array
            uploadedFile = req.files[0];
        }
        // Fallback to req.file for backward compatibility
        else if (req.file) {
            uploadedFile = req.file;
        }
        
        if (uploadedFile) {
            console.log('Processing team member image upload:', uploadedFile.filename);
            // Delete old image if it exists
            if (existingMember.image && existingMember.image.url) {
                try {
                    deleteImageFile(existingMember.image.url);
                } catch (deleteError) {
                    console.warn('Failed to delete old team member image:', deleteError);
                }
            }
            
            imageData = {
                url: getImagePath('team', uploadedFile.filename),
                filename: uploadedFile.filename,
                originalName: uploadedFile.originalname,
                size: uploadedFile.size,
                mimetype: uploadedFile.mimetype
            };
        }

        // Parse the data from FormData
        let teamMemberData = {};
        if (req.body.data) {
            try {
                teamMemberData = JSON.parse(req.body.data);
            } catch (error) {
                console.error('Error parsing team member data:', error);
                return res.status(400).json({
                    success: false,
                    message: 'Invalid team member data format'
                });
            }
        }

        const updateData = { ...teamMemberData };
        
        // Handle flattened multilingual fields from frontend
        if (updateData['name.en'] || updateData['name.per'] || updateData['name.ps']) {
            updateData.name = {
                en: updateData['name.en'] || updateData.name?.en || '',
                per: updateData['name.per'] || updateData.name?.per || '',
                ps: updateData['name.ps'] || updateData.name?.ps || ''
            };
            // Remove flattened fields
            delete updateData['name.en'];
            delete updateData['name.per'];
            delete updateData['name.ps'];
        }
        
        if (updateData['position.en'] || updateData['position.per'] || updateData['position.ps']) {
            updateData.position = {
                en: updateData['position.en'] || updateData.position?.en || '',
                per: updateData['position.per'] || updateData.position?.per || '',
                ps: updateData['position.ps'] || updateData.position?.ps || ''
            };
            // Remove flattened fields
            delete updateData['position.en'];
            delete updateData['position.per'];
            delete updateData['position.ps'];
        }
        
        if (updateData['department.en'] || updateData['department.per'] || updateData['department.ps']) {
            updateData.department = {
                en: updateData['department.en'] || updateData.department?.en || '',
                per: updateData['department.per'] || updateData.department?.per || '',
                ps: updateData['department.ps'] || updateData.department?.ps || ''
            };
            // Remove flattened fields
            delete updateData['department.en'];
            delete updateData['department.per'];
            delete updateData['department.ps'];
        }
        
        if (updateData['bio.en'] || updateData['bio.per'] || updateData['bio.ps']) {
            updateData.bio = {
                en: updateData['bio.en'] || updateData.bio?.en || '',
                per: updateData['bio.per'] || updateData.bio?.per || '',
                ps: updateData['bio.ps'] || updateData.bio?.ps || ''
            };
            // Remove flattened fields
            delete updateData['bio.en'];
            delete updateData['bio.per'];
            delete updateData['bio.ps'];
        }
        
        // Update image data if new image was uploaded
        if (imageData) {
            updateData.image = imageData;
            updateData.imageUrl = imageData.url;
        }

        // Convert string booleans to actual booleans
        if (updateData.featured !== undefined) {
            updateData.featured = updateData.featured === 'true' || updateData.featured === true;
        }
        if (updateData.active !== undefined) {
            updateData.active = updateData.active === 'true' || updateData.active === true;
        }
        if (updateData.order !== undefined) {
            updateData.order = parseInt(updateData.order) || 1;
        }

        console.log('Updating team member with data:', updateData);
        const teamMember = await teamMemberModel.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        );

        console.log('Team member update successful:', teamMember);
        const transformed = transformTeamMemberImages(teamMember);
        
        res.status(200).json({
            success: true,
            data: transformed,
            message: 'Team member updated successfully'
        });
    } catch (error) {
        console.error('Update Team Member Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update team member',
            error: error.message
        });
    }
};

export const deleteTeamMember = async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid team member ID'
            });
        }
        
        // Get existing data to check for image
        const existingMember = await teamMemberModel.findById(id);
        if (!existingMember) {
            return res.status(404).json({
                success: false,
                message: 'Team member not found'
            });
        }

        // Delete associated image if it exists
        if (existingMember.image && existingMember.image.url) {
            try {
                deleteImageFile(existingMember.image.url);
            } catch (deleteError) {
                console.warn('Failed to delete team member image:', deleteError);
            }
        }

        await teamMemberModel.findByIdAndDelete(id);

        res.status(200).json({
            success: true,
            message: 'Team member deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete team member',
            error: error.message
        });
    }
};

// Export upload middleware for this controller - accept any field name (image, imageFile, photo, etc.)
import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Create a dedicated multer instance for team members that accepts any field name
const createTeamMemberUpload = () => {
    const storage = multer.diskStorage({
        destination: (req, file, cb) => {
            try {
                const baseImagesDir = path.join(process.cwd(), 'includes', 'images');
                const collectionDir = path.join(baseImagesDir, 'team');
                const now = new Date();
                const year = now.getFullYear();
                const month = String(now.getMonth() + 1).padStart(2, '0');
                const yearDir = path.join(collectionDir, year.toString());
                const monthDir = path.join(yearDir, month);
                
                [baseImagesDir, collectionDir, yearDir, monthDir].forEach(dir => {
                    if (!fs.existsSync(dir)) {
                        fs.mkdirSync(dir, { recursive: true });
                    }
                });
                
                cb(null, monthDir);
            } catch (error) {
                cb(error);
            }
        },
        filename: (req, file, cb) => {
            try {
                const timestamp = Date.now();
                const randomString = Math.random().toString(36).substring(2, 15);
                const ext = path.extname(file.originalname);
                const nameWithoutExt = path.basename(file.originalname, ext);
                const sanitizedName = nameWithoutExt.replace(/[^a-zA-Z0-9]/g, '_');
                const uniqueFilename = `${sanitizedName}_${timestamp}_${randomString}${ext}`;
                cb(null, uniqueFilename);
            } catch (error) {
                cb(error);
            }
        }
    });
    
    const fileFilter = (req, file, cb) => {
        const lowerExt = path.extname(file.originalname).toLowerCase().replace('.', '');
        const mime = (file.mimetype || '').toLowerCase();
        const allowedImages = /jpeg|jpg|png|gif|webp|svg/;
        const allowedMimeTypes = /^image\/(jpeg|jpg|png|gif|webp|svg\+xml)$/;
        const extname = allowedImages.test(lowerExt);
        const mimetype = allowedMimeTypes.test(mime);
        
        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only image files (JPEG, JPG, PNG, GIF, WebP, SVG) are allowed!'));
        }
    };
    
    return multer({
        storage: storage,
        limits: {
            fileSize: 100 * 1024 * 1024, // 100MB
            files: 5
        },
        fileFilter: fileFilter
    });
};

export const uploadTeamMemberImage = [
    setCollectionName('team'),
    createTeamMemberUpload().any() // Accept any field name - handles 'image', 'imageFile', or any other name
];
export const handleTeamMemberUploadError = handleUploadError;

// Simple status update function that bypasses validation
export const updateTeamMembersStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        console.log('🔄 updateTeamMembersStatus called with:', { id, status });
        
        // Determine active status based on the new status
        const isActive = status === 'Published' || status === 'published';
        
        console.log('🔍 Status transformation:', {
            originalStatus: status,
            isActive: isActive
        });
        
        // Update both status and active fields
        const updateData = await teamMemberModel.findByIdAndUpdate(
            id, 
            { 
                status: status,
                active: isActive
            }, 
            { new: true }
        );
        
        console.log('📊 Database update result:', updateData ? 'SUCCESS' : 'NOT FOUND');
        console.log('📊 Updated item status:', updateData?.status);
        
        if (!updateData) {
            return res.status(404).json({
                success: false,
                message: 'TeamMembers item not found'
            });
        }
        
        res.status(200).json({
            success: true,
            data: updateData,
            message: 'TeamMembers item status updated successfully'
        });
        
    } catch (error) {
        console.error('Error updating teamMembers status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update teamMembers status',
            error: error.message
        });
    }
};