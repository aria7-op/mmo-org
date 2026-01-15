import Volunteer from '../models/volunteerModel.js';
import { getImagePath, setCollectionName, handleUploadError, deleteImageFile } from '../middleware/imageUpload.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const makeAbsoluteUrl = (url) => {
  if (!url) return url;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const baseUrl = process.env.BACKEND_URL || 'https://backend.mmo.org.af';
  return url.startsWith('/') ? `${baseUrl}${url}` : `${baseUrl}/${url}`;
};

const transform = (item) => {
  const obj = item.toObject ? item.toObject({ virtuals: true }) : item;
  if (obj.image && obj.image.url) obj.image.url = makeAbsoluteUrl(obj.image.url);
  return obj;
};

export const getVolunteers = async (req, res) => {
    try {
        const volunteers = await Volunteer.find().populate('assignedProgram').sort({ applicationDate: -1 });
        res.status(200).json({ success: true, data: volunteers.map(transform) });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch volunteers' });
    }
};

export const getVolunteer = async (req, res) => {
    try {
        const volunteer = await Volunteer.findById(req.params.id).populate('assignedProgram');
        if (!volunteer) return res.status(404).json({ success: false, message: 'Volunteer not found' });
        res.status(200).json({ success: true, data: transform(volunteer) });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch volunteer' });
    }
};

export const createVolunteer = async (req, res) => {
    try {
        let data;
        if (req.body.data) {
            // Handle multipart/form-data where data is a JSON string
            data = typeof req.body.data === 'string' ? JSON.parse(req.body.data) : req.body.data;
        } else {
            // Handle direct JSON body
            data = req.body;
        }
        
        // Map frontend form fields to backend model fields
        // Frontend VolunteerForm sends: firstName, lastName, email, city
        // Backend expects: name, email, phone, address, etc.
        const volunteerData = {
            name: (data.firstName && data.lastName) 
                ? `${data.firstName} ${data.lastName}`.trim() 
                : data.name || '',
            email: data.email,
            phone: data.phone || '',
            address: data.city || data.address || '', // Map city to address
            skills: data.skills || [],
            availability: data.availability || '',
            interests: data.interests || [],
            experience: data.experience || '',
            status: 'pending'
        };
        
        // Handle image upload if present
        if (req.file) {
            volunteerData.image = {
                url: getImagePath('volunteers', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype,
            };
        }
        
        const volunteer = new Volunteer(volunteerData);
        await volunteer.save();
        res.status(201).json({ 
            success: true, 
            data: transform(volunteer), 
            message: 'Thanks for your interest! We will contact you soon.' 
        });
    } catch (error) {
        console.error('Error creating volunteer:', error);
        if (error.name === 'ValidationError') {
            return res.status(400).json({ success: false, message: 'Validation error', error: error.message });
        }
        res.status(500).json({ success: false, message: 'Failed to create volunteer', error: error.message });
    }
};

export const updateVolunteer = async (req, res) => {
    try {
        let data;
        if (req.body.data) {
            // Handle multipart/form-data where data is a JSON string
            data = typeof req.body.data === 'string' ? JSON.parse(req.body.data) : req.body.data;
        } else {
            // Handle direct JSON body
            data = req.body;
        }
        
        // Handle image upload if present
        if (req.file) {
            const existing = await Volunteer.findById(req.params.id);
            if (existing?.image?.url) deleteImageFile(existing.image.url);
            data.image = {
                url: getImagePath('volunteers', req.file.filename),
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype,
            };
        }
        
        const volunteer = await Volunteer.findByIdAndUpdate(req.params.id, data, { new: true });
        if (!volunteer) return res.status(404).json({ success: false, message: 'Volunteer not found' });
        res.status(200).json({ success: true, data: transform(volunteer) });
    } catch (error) {
        console.error('Error updating volunteer:', error);
        res.status(500).json({ success: false, message: 'Failed to update volunteer', error: error.message });
    }
};

export const deleteVolunteer = async (req, res) => {
    try {
        const volunteer = await Volunteer.findById(req.params.id);
        if (!volunteer) return res.status(404).json({ success: false, message: 'Volunteer not found' });
        
        // Delete image if exists
        if (volunteer.image?.url) deleteImageFile(volunteer.image.url);
        
        await Volunteer.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, message: 'Volunteer deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete volunteer' });
    }
};

const createUpload = () => {
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      const dir = path.join(process.cwd(), 'includes', 'images', 'volunteers', new Date().getFullYear().toString(), String(new Date().getMonth() + 1).padStart(2, '0'));
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `${Date.now()}_${Math.random().toString(36).substring(2,10)}${ext}`);
    }
  });
  return multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });
};

export const uploadVolunteerImage = [ setCollectionName('volunteers'), createUpload().single('image') ];
export const handleVolunteerUploadError = handleUploadError;

