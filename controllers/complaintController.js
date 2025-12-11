import Complaint from '../models/complaintModel.js';

export const getComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find().populate('assignedTo').sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: complaints });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch complaints' });
    }
};

export const getComplaint = async (req, res) => {
    try {
        const complaint = await Complaint.findById(req.params.id).populate('assignedTo');
        if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });
        res.status(200).json({ success: true, data: complaint });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch complaint' });
    }
};

export const createComplaint = async (req, res) => {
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
        const complaintData = {
            type: data.type || 'feedback', // Frontend sends: 'feedback', 'complaint', 'suggestion', 'other'
            subject: data.subject || 'No Subject',
            description: data.message || data.description, // Frontend sends 'message', backend expects 'description'
            complainantName: data.name || data.complainantName, // Frontend sends 'name', backend expects 'complainantName'
            email: data.email,
            phone: data.phone || '',
            status: 'new',
            priority: 'medium'
        };
        
        // Map frontend 'type' values to backend enum values
        if (data.type === 'suggestion' || data.type === 'other') {
            complaintData.type = 'feedback'; // Map to valid enum value
        }
        
        const complaint = new Complaint(complaintData);
        await complaint.save();
        res.status(201).json({ success: true, data: complaint, message: 'Thank you for your feedback. We will review and respond soon.' });
    } catch (error) {
        console.error('Error creating complaint:', error);
        if (error.name === 'ValidationError') {
            return res.status(400).json({ success: false, message: 'Validation error', error: error.message });
        }
        res.status(500).json({ success: false, message: 'Failed to create complaint', error: error.message });
    }
};

export const updateComplaint = async (req, res) => {
    try {
        let data;
        if (req.body.data) {
            // Handle multipart/form-data where data is a JSON string
            data = typeof req.body.data === 'string' ? JSON.parse(req.body.data) : req.body.data;
        } else {
            // Handle direct JSON body
            data = req.body;
        }
        const complaint = await Complaint.findByIdAndUpdate(req.params.id, data, { new: true });
        if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });
        res.status(200).json({ success: true, data: complaint });
    } catch (error) {
        console.error('Error updating complaint:', error);
        res.status(500).json({ success: false, message: 'Failed to update complaint', error: error.message });
    }
};

export const deleteComplaint = async (req, res) => {
    try {
        const complaint = await Complaint.findByIdAndDelete(req.params.id);
        if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });
        res.status(200).json({ success: true, message: 'Complaint deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete complaint' });
    }
};

