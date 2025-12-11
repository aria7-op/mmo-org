import usersModel from "../models/usersModel.js";
import bcrypt from 'bcrypt';

import { uploadSingle, uploadMultiple, uploadFields, handleUploadError, getImagePath } from '../middleware/imageUpload.js';
import { deleteImage } from '../utils/imageUtils.js';
export const getAllUser = async(req, res) => {
    try
    {
        const fetchUser = await usersModel.find({},{
                 _id: 1, 
                firstName: 1, 
                lastName: 1, 
                gender: 1, 
                email: 1,
                role: 1, 
                image: 1 
        });
        res.status(200).json({
            success: true,
            message: 'users has been fetch successfully from database',
            data: fetchUser
        });
    }
    catch(err)
    {
        res.status(500).json({
            success: false,
            message: 'failed to fetch users from database',
            error: err
        });
    }
};

export const postNewUser = async (req, res) =>{
    try
    {
        // Parse user data from FormData
        let userData = req.body;
        
        // If data is sent as JSON string in 'data' field (from FormData)
        if (req.body.data) {
            try {
                userData = JSON.parse(req.body.data);
            } catch (parseError) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid data format'
                });
            }
        }
        
        const {firstName, lastName, gender, email, role, password, username, userImage} = userData;

        // Debug logging
        console.log('Received user data:', userData);
        console.log('Parsed fields:', { firstName, lastName, gender, email, role, password: password ? '[HIDDEN]' : 'undefined' });

        // All fields are now optional - no validation needed

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email format'
            });
        }

        // Validate gender if provided
        if (gender && !['Male', 'Female'].includes(gender)) {
            return res.status(400).json({
                success: false,
                message: 'Gender must be either Male or Female'
            });
        }

        const existingUser = await usersModel.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User with this email already exists'
            });
        }

        // Handle username - convert empty strings to null/undefined for sparse unique index
        let processedUsername = null;
        if (username !== undefined && username !== null && username !== '' && typeof username === 'string' && username.trim() !== '') {
            processedUsername = username.trim();
            // Check if username already exists (only if it's not empty)
            const existingUsername = await usersModel.findOne({ username: processedUsername });
            if (existingUsername) {
                return res.status(400).json({
                    success: false,
                    message: 'Username already exists'
                });
            }
        }

        // Handle image upload
        let imageData = null;
        let imagesData = [];
        
        if (req.file) {
            imageData = {
                url: getImagePath('users', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }
        
        if (req.files) {
            if (Array.isArray(req.files)) {
                imagesData = req.files.map(file => ({
                    url: getImagePath('users', file.filename),
                    filename: file.filename,
                    originalName: file.originalname,
                    size: file.size,
                    mimetype: file.mimetype
                }));
            }
        }

        const saltFormat = 15; 
        const hashedPassword = await bcrypt.hash(password, saltFormat);

        const multiLangFirstName = {
            en: firstName?.en || firstName || '',
            per: firstName?.per || '',
            ps: firstName?.ps || ''
        };

        const multiLangLastName = {
            en: lastName?.en || lastName || '',
            per: lastName?.per || '',
            ps: lastName?.ps || ''
        };

        const addUser = new usersModel({
            firstName: multiLangFirstName,
            lastName: multiLangLastName,
            gender: gender,
            email: email,
            username: processedUsername, // null if empty, trimmed string if provided
            role: role,
            password: hashedPassword,
            // Add image data to model
            image: imageData,
            images: imagesData,
        });

        await addUser.save();
        res.status(201).json({
            success: true,
            message: 'User has been added successfully',
            data: addUser
        });
    }
    catch(err)
    {
        console.error('Error creating user:', err);
        res.status(500).json({
            success: false,
            message: 'failed to add new user',
            error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
        });
    }
};

export const findUser = async (req, res) => {
    try
    {
        const {id} = req.params;
        const findId = await usersModel.findById(id).select('_id firstName lastName gender email role image');
        if(!findId){
            res.status(404).json({
                success: false,
                message: 'ID has not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'ID has found successfully',
            data: findId
        });

    }
    catch(err)
    {
        res.status(500).json({
            success: false,
            message: 'failed to find the id'

        });
    }
};

export const updateUser = async (req, res) => {
    try {
        const {id} = req.params;
        
        // Get existing data first
        const existingData = await usersModel.findById(id);
        if (!existingData) {
            return res.status(404).json({
                success: false,
                message: 'User data not found for update'
            });
        }

        // Handle image upload
        let imageData = null;
        let imagesData = [];
        
        if (req.file) {
            // Delete old image if it exists
            if (existingData.image && existingData.image.url) {
                deleteImage(existingData.image.url);
            }
            
            imageData = {
                url: getImagePath('users', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }
        
        if (req.files) {
            // Delete old images if they exist
            if (existingData.images && Array.isArray(existingData.images)) {
                existingData.images.forEach(img => {
                    if (img.url) deleteImage(img.url);
                });
            }
            
            if (Array.isArray(req.files)) {
                imagesData = req.files.map(file => ({
                    url: getImagePath('users', file.filename),
                    filename: file.filename,
                    originalName: file.originalname,
                    size: file.size,
                    mimetype: file.mimetype
                }));
            }
        }

        // Parse user data from FormData
        let updateRow = req.body;
        
        // If data is sent as JSON string in 'data' field (from FormData)
        if (req.body.data) {
            try {
                updateRow = JSON.parse(req.body.data);
            } catch (parseError) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid data format'
                });
            }
        }
        
        // Update image data if new images were uploaded
        if (imageData) {
            updateRow.image = imageData;
        }
        if (imagesData.length > 0) {
            updateRow.images = imagesData;
        }

        // Handle password - only update if provided and not empty
        if (updateRow.password && updateRow.password.trim() !== '') {
            const saltFormat = 15;
            updateRow.password = await bcrypt.hash(updateRow.password, saltFormat);
        } else {
            // Remove password from update if it's empty
            delete updateRow.password;
        }

        // Handle username - convert empty strings to null/undefined for sparse unique index
        if (updateRow.username !== undefined) {
            if (updateRow.username === '' || (typeof updateRow.username === 'string' && updateRow.username.trim() === '')) {
                // Set to null for sparse index (allows multiple nulls but not duplicate empty strings)
                updateRow.username = null;
            } else {
                // Trim non-empty username
                updateRow.username = updateRow.username.trim();
                // Check if username already exists for another user (only if it's not empty and different from current)
                if (updateRow.username !== existingData.username) {
                    const existingUsername = await usersModel.findOne({ 
                        username: updateRow.username,
                        _id: { $ne: id } // Exclude current user
                    });
                    if (existingUsername) {
                        return res.status(400).json({
                            success: false,
                            message: 'Username already exists'
                        });
                    }
                }
            }
        }

        // Normalize multilingual names if provided
        if (updateRow.firstName) {
            updateRow.firstName = {
                en: updateRow.firstName?.en || updateRow.firstName || existingData.firstName?.en || '',
                per: updateRow.firstName?.per || existingData.firstName?.per || '',
                ps: updateRow.firstName?.ps || existingData.firstName?.ps || ''
            };
        }
        if (updateRow.lastName) {
            updateRow.lastName = {
                en: updateRow.lastName?.en || updateRow.lastName || existingData.lastName?.en || '',
                per: updateRow.lastName?.per || existingData.lastName?.per || '',
                ps: updateRow.lastName?.ps || existingData.lastName?.ps || ''
            };
        }

        const updateUser = await usersModel.findByIdAndUpdate(id, updateRow, { new: true, runValidators: true });

        res.status(200).json({
            success: true,
            data: updateUser,
            message: 'Data has been updated successfully'
        });

    }
    catch(err)
    {
        res.status(500).json({
            success: false,
            message: 'failed to update your record',
            error: err.message
        });
    }
};
export const deleteusers = async (req, res) => {
    try {
        const {id} = req.params;
        
        // Get existing data to check for images
        const existingData = await usersModel.findById(id);
        if (!existingData) {
            return res.status(404).json({
                success: false,
                message: 'users data not found for deletion'
            });
        }

        
        // Delete associated images if they exist
        if (existingData.image && existingData.image.url) {
            deleteImage(existingData.image.url);
        }
        if (existingData.images && Array.isArray(existingData.images)) {
            existingData.images.forEach(img => {
                if (img.url) deleteImage(img.url);
            });
        }

        const deleteData = await usersModel.findByIdAndDelete(id);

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
export const uploadUsersImage = uploadSingle('image', 'users');
export const handleUsersUploadError = handleUploadError;