import OrganizationProfile from '../models/organizationProfileModel.js';

export const getOrganizationProfile = async (req, res) => {
    try {
        const profile = await OrganizationProfile.findOne().sort({ _id: -1 });
        res.status(200).json({ success: true, data: profile });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch organization profile' });
    }
};

export const createOrganizationProfile = async (req, res) => {
    try {
        const data = JSON.parse(req.body.data || req.body);
        const profile = new OrganizationProfile(data);
        await profile.save();
        res.status(201).json({ success: true, data: profile });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to create organization profile' });
    }
};

export const updateOrganizationProfile = async (req, res) => {
    try {
        const data = JSON.parse(req.body.data || req.body);
        const profile = await OrganizationProfile.findByIdAndUpdate(req.params.id, data, { new: true });
        if (!profile) return res.status(404).json({ success: false, message: 'Organization profile not found' });
        res.status(200).json({ success: true, data: profile });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update organization profile' });
    }
};

export const deleteOrganizationProfile = async (req, res) => {
    try {
        const profile = await OrganizationProfile.findByIdAndDelete(req.params.id);
        if (!profile) return res.status(404).json({ success: false, message: 'Organization profile not found' });
        res.status(200).json({ success: true, message: 'Organization profile deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete organization profile' });
    }
};


