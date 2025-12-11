import Province from '../models/provinceModel.js';

export const getProvinces = async (req, res) => {
    try {
        const provinces = await Province.find().populate('programs focusAreas').sort({ name: 1 });
        res.status(200).json({ success: true, data: provinces });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch provinces' });
    }
};

export const getProvince = async (req, res) => {
    try {
        const province = await Province.findById(req.params.id).populate('programs focusAreas');
        if (!province) return res.status(404).json({ success: false, message: 'Province not found' });
        res.status(200).json({ success: true, data: province });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch province' });
    }
};

export const createProvince = async (req, res) => {
    try {
        let data = {};
        if (req.body && req.body.data) {
            // Parse JSON string from multipart/form-data
            try {
                data = JSON.parse(req.body.data);
            } catch (parseError) {
                console.error('Error parsing province data:', parseError);
                return res.status(400).json({ success: false, message: 'Invalid JSON data format', error: parseError.message });
            }
        } else if (req.body) {
            // Direct JSON body (not multipart)
            data = req.body;
        }
        
        console.log('Province data received:', JSON.stringify(data, null, 2));
        
        const province = new Province(data);
        await province.save();
        res.status(201).json({ success: true, data: province });
    } catch (error) {
        console.error('Error creating province:', error);
        if (error.name === 'ValidationError') {
            return res.status(400).json({ success: false, message: 'Validation error', error: error.message });
        }
        res.status(500).json({ success: false, message: 'Failed to create province', error: error.message });
    }
};

export const updateProvince = async (req, res) => {
    try {
        let data = {};
        if (req.body && req.body.data) {
            data = JSON.parse(req.body.data);
        } else if (req.body) {
            data = req.body;
        }
        const province = await Province.findByIdAndUpdate(req.params.id, data, { new: true });
        if (!province) return res.status(404).json({ success: false, message: 'Province not found' });
        res.status(200).json({ success: true, data: province });
    } catch (error) {
        console.error('Error updating province:', error);
        res.status(500).json({ success: false, message: 'Failed to update province', error: error.message });
    }
};

export const deleteProvince = async (req, res) => {
    try {
        const province = await Province.findByIdAndDelete(req.params.id);
        if (!province) return res.status(404).json({ success: false, message: 'Province not found' });
        res.status(200).json({ success: true, message: 'Province deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete province' });
    }
};


