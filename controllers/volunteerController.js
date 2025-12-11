import Volunteer from '../models/volunteerModel.js';

export const getVolunteers = async (req, res) => {
    try {
        const volunteers = await Volunteer.find().populate('assignedProgram').sort({ applicationDate: -1 });
        res.status(200).json({ success: true, data: volunteers });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch volunteers' });
    }
};

export const getVolunteer = async (req, res) => {
    try {
        const volunteer = await Volunteer.findById(req.params.id).populate('assignedProgram');
        if (!volunteer) return res.status(404).json({ success: false, message: 'Volunteer not found' });
        res.status(200).json({ success: true, data: volunteer });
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
        
        const volunteer = new Volunteer(volunteerData);
        await volunteer.save();
        res.status(201).json({ 
            success: true, 
            data: volunteer, 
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
        const volunteer = await Volunteer.findByIdAndUpdate(req.params.id, data, { new: true });
        if (!volunteer) return res.status(404).json({ success: false, message: 'Volunteer not found' });
        res.status(200).json({ success: true, data: volunteer });
    } catch (error) {
        console.error('Error updating volunteer:', error);
        res.status(500).json({ success: false, message: 'Failed to update volunteer', error: error.message });
    }
};

export const deleteVolunteer = async (req, res) => {
    try {
        const volunteer = await Volunteer.findByIdAndDelete(req.params.id);
        if (!volunteer) return res.status(404).json({ success: false, message: 'Volunteer not found' });
        res.status(200).json({ success: true, message: 'Volunteer deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete volunteer' });
    }
};

