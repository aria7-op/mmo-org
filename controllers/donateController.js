import donateModel from "../models/donateModel.js";
import mongoose from "mongoose";

import { uploadSingle, uploadMultiple, uploadFields, handleUploadError, getImagePath } from '../middleware/imageUpload.js';
import { deleteImage } from '../utils/imageUtils.js';
import { findContentBySlug, getLocalizedText, createSlug } from '../utils/slugUtils.js';
export const getAllDonate = async (req, res) => {
    try{
        const getDonateData = await donateModel.find({});
        res.status(200).json({
            success: true,
            data: getDonateData,
            message: 'Donates data fetched successfully'
        });
    } 
    catch(error){
        res.status(500).json({
            success: false,
            message: 'failed to fetch donates from database'
        });
    }
};

export const postDonate = async (req, res) => {
    try {
        // Handle both JSON and multipart/form-data requests
        let data = req.body;
        if (req.body.data) {
            // Handle multipart/form-data where data is a JSON string
            data = typeof req.body.data === 'string' ? JSON.parse(req.body.data) : req.body.data;
        }
        
        // Handle image upload
        let imageData = null;
        let imagesData = [];
        
        if (req.file) {
            imageData = {
                url: getImagePath('donations', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }
        
        if (req.files) {
            if (Array.isArray(req.files)) {
                imagesData = req.files.map(file => ({
                    url: getImagePath('donations', file.filename),
                    filename: file.filename,
                    originalName: file.originalname,
                    size: file.size,
                    mimetype: file.mimetype
                }));
            } else {
                // Handle multiple fields
                Object.keys(req.files).forEach(fieldName => {
                    const files = req.files[fieldName];
                    if (Array.isArray(files)) {
                        imagesData = files.map(file => ({
                            url: getImagePath('donations', file.filename),
                            filename: file.filename,
                            originalName: file.originalname,
                            size: file.size,
                            mimetype: file.mimetype
                        }));
                    }
                });
            }
        }

        // Map frontend form fields to backend model fields
        // Frontend sends: firstName, lastName, email, city, zipCode, amount, payment-method, period
        // Backend expects: donorName, donorEmail, mobile, country, city, zipCode, amount, currency, paymentMethod, period
        
        const firstName = data.firstName || '';
        const lastName = data.lastName || '';
        const donorName = data.donorName || (firstName && lastName ? `${firstName} ${lastName}`.trim() : firstName || lastName || '');
        
        // Map payment-method values from frontend to backend enum values
        let paymentMethod = data.paymentMethod || data['payment-method'] || 'credit-card';
        if (paymentMethod === 'dbt') {
            paymentMethod = 'bank-transfer';
        } else if (paymentMethod === 'cp') {
            paymentMethod = 'bank-transfer'; // cheque payment maps to bank transfer
        } else if (paymentMethod === 'pp') {
            paymentMethod = 'paypal';
        }
        
        const donateInfo = new donateModel({
            type: 'donation',
            donorName: donorName,
            donorEmail: data.email || data.donorEmail || '',
            mobile: data.mobile || data.phone || '',
            country: data.country || '',
            city: data.city || '',
            zipCode: data.zipCode || '',
            period: data.period || 'one_time',
            amount: data.amount || 0,
            currency: data.currency || 'USD',
            donationDate: data.donationDate || new Date(),
            paymentMethod: paymentMethod,
            paymentStatus: data.paymentStatus || 'pending',
            stripePaymentIntentId: data.stripePaymentIntentId || null,
            stripeCustomerId: data.stripeCustomerId || null,
            // Add image data to model
            image: imageData,
        });

    await donateInfo.save();
    res.status(201).json({
        success: true,
        message: 'Donation submitted successfully. Thank you for your support!',
        data: donateInfo
    });
    } catch(err) {
    console.error('Error creating donation:', err);
    if (err.name === 'ValidationError') {
        return res.status(400).json({
            success: false,
            message: 'Validation error',
            error: err.message
        });
    }
    res.status(500).json({
        success: false,
        message: 'Failed to process donation',
        error: err.message
    });
    }
};

export const findDonateOrSearch = async (req, res) => {
  try {
    const { param } = req.params;
    
    // First check if it's a valid MongoDB ObjectId
    if (mongoose.Types.ObjectId.isValid(param)) {
      const donateById = await donateModel.findById(param);
      if (donateById) {
        return res.status(200).json({
          success: true,
          message: 'Donation found by ID',
          data: donateById
        });
      } else {
        return res.status(404).json({
          success: false,
          message: 'Donation not found with the provided ID',
        });
      }
    }

    // Try to find by slug first (using donorName as the main field)
    try {
      const donateBySlug = await findContentBySlug(donateModel, param, 'donorName');
      
      if (donateBySlug) {
        return res.status(200).json({
          success: true,
          message: 'Donation found by slug',
          data: donateBySlug
        });
      }
    } catch (slugError) {
      console.log('Slug search error:', slugError);
      // Continue to regular search if slug search fails
    }

    let dateSearch = null;
    const potentialDate = new Date(param);
    if (!isNaN(potentialDate.getTime())) {
      const startOfDay = new Date(potentialDate);
      startOfDay.setHours(0, 0, 0, 0);
      
      const endOfDay = new Date(potentialDate);
      endOfDay.setHours(23, 59, 59, 999);
      
      dateSearch = {
        $or: [
          { donationDate: { $gte: startOfDay, $lte: endOfDay } },
          { createdAt: { $gte: startOfDay, $lte: endOfDay } },
          { updatedAt: { $gte: startOfDay, $lte: endOfDay } }
        ]
      };
    }

    const escapedParam = param.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const searchRegex = new RegExp(escapedParam, 'i');

    const textSearchQuery = {
      $or: [
        { donorName: { $regex: searchRegex } },
        { donorEmail: { $regex: searchRegex } },
        { mobile: { $regex: searchRegex } },
        { country: { $regex: searchRegex } },
        { currency: { $regex: searchRegex } },
        { paymentMethod: { $regex: searchRegex } },
        { paymentStatus: { $regex: searchRegex } }
      ]
    };

    const numericSearchQuery = {};
    if (!isNaN(param)) {
      const numericValue = Number(param);
      numericSearchQuery.amount = numericValue;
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

    if (dateSearch) {
      if (Object.keys(finalQuery).length === 0) {
        finalQuery = dateSearch;
      } else {
        finalQuery = {
          $or: [
            finalQuery,
            dateSearch
          ]
        };
      }
    }

    if (Object.keys(finalQuery).length === 0) {
      return res.status(404).json({
        success: false,
        message: `No results found for "${param}".`,
      });
    }

    const searchResults = await donateModel.find(finalQuery);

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

export const updateDonate = async (req, res) => {
    try {
        const {id} = req.params;
        // Handle image upload
        let imageData = null;
        let imagesData = [];
        
        if (req.file) {
            // Delete old image if it exists
            if (existingData.image && existingData.image.url) {
                deleteImage(existingData.image.url);
            }
            
            imageData = {
                url: getImagePath('donations', req.file.filename),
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
                    url: getImagePath('donations', file.filename),
                    filename: file.filename,
                    originalName: file.originalname,
                    size: file.size,
                    mimetype: file.mimetype
                }));
            }
        }

        const updateRow = req.body;
        
        // Update image data 

        const updateData = await donateModel.findByIdAndUpdate(id, updateRow);

        if(!updateData){
            res.status(404).json({
                success: false,
                message: 'Donate data has not found for update'
            });
        }

        res.status(200).json({
            success: true,
            data: updateData,
            message: 'Donate has been updated successfully'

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
export const deletedonate = async (req, res) => {
    try {
        const {id} = req.params;
        
        // Get existing data to check for images
        const existingData = await donateModel.findById(id);
        if (!existingData) {
            return res.status(404).json({
                success: false,
                message: 'donate data not found for deletion'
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

        const deleteData = await donateModel.findByIdAndDelete(id);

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
export const uploadDonationsImage = uploadSingle('image', 'donations');
export const handleDonationsUploadError = handleUploadError;