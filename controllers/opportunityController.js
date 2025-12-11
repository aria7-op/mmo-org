import opportunityModel from '../models/opportunities.js';
import mongoose from 'mongoose';

import { uploadSingle, uploadMultiple, uploadFields, handleUploadError, getImagePath } from '../middleware/imageUpload.js';
import { deleteImage } from '../utils/imageUtils.js';
import { findContentBySlug, getLocalizedText, createSlug } from '../utils/slugUtils.js';
export const getAllOpportunities = async (req, res) => {
    try{
        // Fetch all opportunities (admin panel needs to see all statuses)
        const getOpportunityData = await opportunityModel.find({});
        res.status(200).json({
            success: true, 
            data: getOpportunityData,
            message: 'Opportunity data fetched successfully'
        });
    } 
    catch(error){
        res.status(500).json({
            success: false,
            message: 'failed to fetch data from database'
        });
    }
};

export const postOpportunity = async (req, res) => {
    try {
        // Handle image upload
        let imageData = null;
        let imagesData = [];
        
        if (req.file) {
            imageData = {
                url: getImagePath('opportunities', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            };
        }
        
        if (req.files) {
            if (Array.isArray(req.files)) {
                imagesData = req.files.map(file => ({
                    url: getImagePath('opportunities', file.filename),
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
                            url: getImagePath('opportunities', file.filename),
                            filename: file.filename,
                            originalName: file.originalname,
                            size: file.size,
                            mimetype: file.mimetype
                        }));
                    }
                });
            }
        }

        const data = JSON.parse(req.body.data || '{}');
        const {
            title, type, position, description, department, requirements, responsibilities, 
            Participants, duration, location, startDate, endDate, compensation, status,
            // Type-specific fields
            salary, employmentType, experienceLevel,
            fellowshipDuration, stipend, researchArea, mentor,
            internshipDuration, academicCredit, supervisor,
            applicationDeadline, applicationProcess, contactEmail, heroImage
        } = data;
        
        // Handle multi-language data
        // Helper function to safely extract multilingual values
        const getMultiLangValue = (field) => {
            if (field && typeof field === 'object' && (field.en !== undefined || field.per !== undefined || field.ps !== undefined)) {
                // Already a multilingual object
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
        
        // Helper function to handle requirements/responsibilities (can be arrays or strings)
        const getMultiLangArrayOrString = (field) => {
            if (Array.isArray(field)) {
                // Convert array to string
                return {
                    en: field.join(', ') || '',
                    per: '',
                    ps: ''
                };
            } else if (field && typeof field === 'object' && (field.en !== undefined || field.per !== undefined || field.ps !== undefined)) {
                // Already a multilingual object
                return {
                    en: Array.isArray(field.en) ? field.en.join(', ') : (field.en || ''),
                    per: Array.isArray(field.per) ? field.per.join(', ') : (field.per || ''),
                    ps: Array.isArray(field.ps) ? field.ps.join(', ') : (field.ps || '')
                };
            } else {
                // String or other type
                return {
                    en: typeof field === 'string' ? field : (Array.isArray(field) ? field.join(', ') : ''),
                    per: '',
                    ps: ''
                };
            }
        };
        
        const multiLangTitle = getMultiLangValue(title);
        const multiLangPosition = getMultiLangValue(position);
        const multiLangDescription = getMultiLangValue(description);
        const multiLangLocation = getMultiLangValue(location);
        const multiLangFellowshipDuration = getMultiLangValue(fellowshipDuration);
        const multiLangStipend = getMultiLangValue(stipend);
        const multiLangResearchArea = getMultiLangValue(researchArea);
        const multiLangMentor = getMultiLangValue(mentor);
        const multiLangInternshipDuration = getMultiLangValue(internshipDuration);
        const multiLangSupervisor = getMultiLangValue(supervisor);
        const multiLangApplicationProcess = getMultiLangValue(applicationProcess);
        const multiLangRequirements = getMultiLangArrayOrString(requirements);
        const multiLangResponsibilities = getMultiLangArrayOrString(responsibilities);
        
        const opportunity = new opportunityModel({
        title: multiLangTitle,
        type: type,
        position: multiLangPosition,
        description: multiLangDescription,
        department: department,
        requirements: multiLangRequirements,
        responsibilities: multiLangResponsibilities,
        Participants: Participants,
        duration: duration,
        location: multiLangLocation,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        compensation: compensation,
        status: status,
        // Type-specific fields
        salary: salary,
        employmentType: employmentType,
        experienceLevel: experienceLevel,
        fellowshipDuration: multiLangFellowshipDuration,
        stipend: multiLangStipend,
        researchArea: multiLangResearchArea,
        mentor: multiLangMentor,
        internshipDuration: multiLangInternshipDuration,
        academicCredit: academicCredit,
        supervisor: multiLangSupervisor,
        applicationDeadline: applicationDeadline ? new Date(applicationDeadline) : null,
        applicationProcess: multiLangApplicationProcess,
        contactEmail: contactEmail,
        heroImage: heroImage,
    
        // Add image data to model
        image: imageData,
    });

    await opportunity.save();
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

export const findOpportunityOrSearch = async (req, res) => {
  try {
    const { param } = req.params;
    
    // First check if it's a valid MongoDB ObjectId
    if (mongoose.Types.ObjectId.isValid(param)) {
      const opportunityById = await opportunityModel.findById(param);
      if (opportunityById) {
        return res.status(200).json({
          success: true,
          message: 'Opportunity found by ID',
          data: opportunityById
        });
      } else {
        // If ID is valid but not found, return immediately
        return res.status(404).json({
          success: false,
          message: 'Opportunity not found with the provided ID',
        });
      }
    }

    // Try to find by slug first
    try {
      const opportunityBySlug = await findContentBySlug(opportunityModel, param, 'title');
      
      if (opportunityBySlug) {
        return res.status(200).json({
          success: true,
          message: 'Opportunity found by slug',
          data: opportunityBySlug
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
          { startDate: { $gte: startOfDay, $lte: endOfDay } },
          { endDate: { $gte: startOfDay, $lte: endOfDay } },
          { createdAt: { $gte: startOfDay, $lte: endOfDay } },
          { updatedAt: { $gte: startOfDay, $lte: endOfDay } }
        ]
      };
    }

    const escapedParam = param.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const searchRegex = new RegExp(escapedParam, 'i');

    const textSearchQuery = {
      $and: [
        { status: "Active" }, // Only search within active opportunities
        {
          $or: [
            { 'title.en': { $regex: searchRegex } },
            { 'title.per': { $regex: searchRegex } },
            { 'title.ps': { $regex: searchRegex } },
            { type: { $regex: searchRegex } },
            { 'position.en': { $regex: searchRegex } },
            { 'position.per': { $regex: searchRegex } },
            { 'position.ps': { $regex: searchRegex } },
            { 'description.en': { $regex: searchRegex } },
            { 'description.per': { $regex: searchRegex } },
            { 'description.ps': { $regex: searchRegex } },
            { department: { $regex: searchRegex } },
            { duration: { $regex: searchRegex } },
            { 'location.en': { $regex: searchRegex } },
            { 'location.per': { $regex: searchRegex } },
            { 'location.ps': { $regex: searchRegex } },
            { compensation: { $regex: searchRegex } }
          ]
        }
      ]
    };

    // For array fields
    const arraySearchQuery = {
      $and: [
        { status: "Active" },
        {
          $or: [
            { requirements: { $in: [new RegExp(escapedParam, 'i')] } },
            { responsibilities: { $in: [new RegExp(escapedParam, 'i')] } }
          ]
        }
      ]
    };

    const numericSearchQuery = {};
    if (!isNaN(param)) {
      numericSearchQuery.Participants = parseInt(param);
    }

    let finalQuery = {};
    
    // Build the final query based on available search criteria
    const searchConditions = [];
    
    if (Object.keys(textSearchQuery.$and[1].$or).length > 0) {
      searchConditions.push(textSearchQuery);
    }
    
    if (Object.keys(arraySearchQuery.$and[1].$or).length > 0) {
      searchConditions.push(arraySearchQuery);
    }
    
    if (Object.keys(numericSearchQuery).length > 0) {
      searchConditions.push({
        $and: [
          { status: "Active" },
          numericSearchQuery
        ]
      });
    }

    if (searchConditions.length > 0) {
      finalQuery = { $or: searchConditions };
    }

    if (dateSearch) {
      if (Object.keys(finalQuery).length === 0) {
        finalQuery = {
          $and: [
            { status: "Active" },
            dateSearch
          ]
        };
      } else {
        finalQuery = {
          $and: [
            { status: "Active" },
            {
              $or: [
                finalQuery,
                dateSearch
              ]
            }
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

    const searchResults = await opportunityModel.find(finalQuery);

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

export const updateOpportunity = async (req, res) => {
    try {
        const {id} = req.params;
        
        // Get existing data first
        const existingData = await opportunityModel.findById(id);
        if (!existingData) {
            return res.status(404).json({
                success: false,
                message: 'Opportunity data not found for update'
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
                url: getImagePath('opportunities', req.file.filename),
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
                    url: getImagePath('opportunities', file.filename),
                    filename: file.filename,
                    originalName: file.originalname,
                    size: file.size,
                    mimetype: file.mimetype
                }));
            }
        }

        // Parse the JSON data
        const data = JSON.parse(req.body.data || '{}');
        const updateRow = data || {};
        
        // Helper function to safely extract multilingual values
        const getMultiLangValue = (field) => {
            if (field && typeof field === 'object' && (field.en !== undefined || field.per !== undefined || field.ps !== undefined)) {
                // Already a multilingual object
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
        
        // Helper function to handle requirements/responsibilities (can be arrays or strings)
        const getMultiLangArrayOrString = (field) => {
            if (Array.isArray(field)) {
                // Convert array to string
                return {
                    en: field.join(', ') || '',
                    per: '',
                    ps: ''
            };
            } else if (field && typeof field === 'object' && (field.en !== undefined || field.per !== undefined || field.ps !== undefined)) {
                // Already a multilingual object
                return {
                    en: Array.isArray(field.en) ? field.en.join(', ') : (field.en || ''),
                    per: Array.isArray(field.per) ? field.per.join(', ') : (field.per || ''),
                    ps: Array.isArray(field.ps) ? field.ps.join(', ') : (field.ps || '')
            };
            } else {
                // String or other type
                return {
                    en: typeof field === 'string' ? field : (Array.isArray(field) ? field.join(', ') : ''),
                    per: '',
                    ps: ''
            };
        }
        };
        
        // Handle multi-language data
        if (updateRow.title) updateRow.title = getMultiLangValue(updateRow.title);
        if (updateRow.position) updateRow.position = getMultiLangValue(updateRow.position);
        if (updateRow.description) updateRow.description = getMultiLangValue(updateRow.description);
        if (updateRow.location) updateRow.location = getMultiLangValue(updateRow.location);
        if (updateRow.fellowshipDuration) updateRow.fellowshipDuration = getMultiLangValue(updateRow.fellowshipDuration);
        if (updateRow.stipend) updateRow.stipend = getMultiLangValue(updateRow.stipend);
        if (updateRow.researchArea) updateRow.researchArea = getMultiLangValue(updateRow.researchArea);
        if (updateRow.mentor) updateRow.mentor = getMultiLangValue(updateRow.mentor);
        if (updateRow.internshipDuration) updateRow.internshipDuration = getMultiLangValue(updateRow.internshipDuration);
        if (updateRow.supervisor) updateRow.supervisor = getMultiLangValue(updateRow.supervisor);
        if (updateRow.applicationProcess) updateRow.applicationProcess = getMultiLangValue(updateRow.applicationProcess);
        if (updateRow.requirements) updateRow.requirements = getMultiLangArrayOrString(updateRow.requirements);
        if (updateRow.responsibilities) updateRow.responsibilities = getMultiLangArrayOrString(updateRow.responsibilities);
        
        // Handle date conversion
        if (updateRow.startDate) {
            updateRow.startDate = new Date(updateRow.startDate);
        }
        if (updateRow.endDate) {
            updateRow.endDate = new Date(updateRow.endDate);
        }
        if (updateRow.applicationDeadline) {
            updateRow.applicationDeadline = new Date(updateRow.applicationDeadline);
        }
        
        // Update image data if new images were uploaded
        if (imageData) {
            updateRow.image = imageData;
            updateRow.imageUrl = imageData.url;
        }
        if (imagesData.length > 0) {
            updateRow.images = imagesData;
        }
 
        const updatedOpportunity = await opportunityModel.findByIdAndUpdate(id, updateRow, { new: true });

        if(!updatedOpportunity){
            res.status(404).json({
                success: false,
                message: 'Opportunity data has not found for update'
            });
        }

        res.status(200).json({
            success: true,
            data: updatedOpportunity,
            message: 'Data has been updated successfully'
        });

    }
    catch(err)
    {
        console.error('Error updating opportunity:', err);
        res.status(500).json({
            success: false,
            message: 'failed to update your record',
            error: err.message
        });
    }
};
export const deleteOpportunity = async (req, res) => {
    try {
        const {id} = req.params;
        
        // Get existing data to check for images
        const existingData = await opportunityModel.findById(id);
        if (!existingData) {
            return res.status(404).json({
                success: false,
                message: 'opportunity data not found for deletion'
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

        const deleteData = await opportunityModel.findByIdAndDelete(id);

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
export const uploadOpportunityImage = uploadSingle('image', 'opportunities');
export const handleOpportunityUploadError = handleUploadError;

// Simple status update function that bypasses validation
export const updateOpportunitiesStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        console.log('🔄 updateOpportunitiesStatus called with:', { id, status });
        
        // Update only the status field
        const updateData = await opportunityModel.findByIdAndUpdate(
            id, 
            { status: status }, 
            { new: true }
        );
        
        console.log('📊 Database update result:', updateData ? 'SUCCESS' : 'NOT FOUND');
        console.log('📊 Updated item status:', updateData?.status);
        
        if (!updateData) {
            return res.status(404).json({
                success: false,
                message: 'Opportunities item not found'
            });
        }
        
        res.status(200).json({
            success: true,
            data: updateData,
            message: 'Opportunities item status updated successfully'
        });
        
    } catch (error) {
        console.error('Error updating opportunities status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update opportunities status',
            error: error.message
        });
    }
};