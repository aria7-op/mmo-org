import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import AdminLayout from '../layouts/AdminLayout';

const StrategicPartnershipsAdmin = () => {
    const navigate = useNavigate();
    const [partnershipsData, setPartnershipsData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        title: { en: '', per: '', ps: '' },
        subtitle: { en: '', per: '', ps: '' },
        introduction: { en: '', per: '', ps: '' },
        partnershipCategories: [],
        partners: [],
        partnershipBenefits: [],
        partnershipProcess: { en: '', per: '', ps: '' },
        status: 'active'
    });
    const [heroImage, setHeroImage] = useState(null);
    const [images, setImages] = useState([]);
    const [partnerLogos, setPartnerLogos] = useState([]);
    const [previewHero, setPreviewHero] = useState(null);
    const [previewImages, setPreviewImages] = useState([]);

    useEffect(() => {
        fetchPartnershipsData();
    }, []);

    const fetchPartnershipsData = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('adminToken');
            const response = await fetch('/bck/about/strategic-partnerships', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            
            if (result.success && result.data) {
                setPartnershipsData(result.data);
                setFormData({
                    title: result.data.title || { en: '', per: '', ps: '' },
                    subtitle: result.data.subtitle || { en: '', per: '', ps: '' },
                    introduction: result.data.introduction || { en: '', per: '', ps: '' },
                    partnershipCategories: result.data.partnershipCategories || [],
                    partners: result.data.partners || [],
                    partnershipBenefits: result.data.partnershipBenefits || [],
                    partnershipProcess: result.data.partnershipProcess || { en: '', per: '', ps: '' },
                    status: result.data.status || 'active'
                });
                setPreviewHero(result.data.heroImageUrl || null);
                setPreviewImages(result.data.images || []);
            }
        } catch (error) {
            toast.error('Failed to load partnerships data');
            console.error('Error fetching partnerships data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (field, lang, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: {
                ...prev[field],
                [lang]: value
            }
        }));
    };

    const handleAddPartnershipCategory = () => {
        setFormData(prev => ({
            ...prev,
            partnershipCategories: [...prev.partnershipCategories, {
                name: { en: '', per: '', ps: '' },
                description: { en: '', per: '', ps: '' },
                icon: 'fa-handshake',
                color: '#667eea',
                order: prev.partnershipCategories.length
            }]
        }));
    };

    const handleUpdatePartnershipCategory = (index, field, lang, value) => {
        setFormData(prev => ({
            ...prev,
            partnershipCategories: prev.partnershipCategories.map((category, i) => 
                i === index 
                    ? { 
                        ...category, 
                        [field]: field === 'icon' || field === 'color' ? value : {
                            ...category[field],
                            [lang]: value
                        }
                    }
                    : category
            )
        }));
    };

    const handleRemovePartnershipCategory = (index) => {
        setFormData(prev => ({
            ...prev,
            partnershipCategories: prev.partnershipCategories.filter((_, i) => i !== index)
        }));
    };

    const handleAddPartner = () => {
        setFormData(prev => ({
            ...prev,
            partners: [...prev.partners, {
                name: { en: '', per: '', ps: '' },
                description: { en: '', per: '', ps: '' },
                category: '',
                partnershipType: 'strategic',
                logo: null,
                website: '',
                contactInfo: {
                    email: '',
                    phone: '',
                    address: { en: '', per: '', ps: '' }
                },
                partnershipDuration: '',
                keyAchievements: [],
                status: 'active',
                order: prev.partners.length
            }]
        }));
    };

    const handleUpdatePartner = (index, field, lang, value) => {
        setFormData(prev => ({
            ...prev,
            partners: prev.partners.map((partner, i) => {
                if (i === index) {
                    if (field.startsWith('contactInfo.')) {
                        const contactField = field.split('.')[1];
                        return {
                            ...partner,
                            contactInfo: {
                                ...partner.contactInfo,
                                [contactField]: contactField === 'email' || contactField === 'phone' 
                                    ? value 
                                    : {
                                        ...partner.contactInfo[contactField],
                                        [lang]: value
                                    }
                            }
                        };
                    } else if (field === 'keyAchievements') {
                        return { ...partner, [field]: value };
                    } else if (field === 'logo' || field === 'website' || field === 'partnershipDuration' || field === 'category' || field === 'partnershipType' || field === 'status') {
                        return { ...partner, [field]: value };
                    } else {
                        return {
                            ...partner,
                            [field]: {
                                ...partner[field],
                                [lang]: value
                            }
                        };
                    }
                }
                return partner;
            })
        }));
    };

    const handleRemovePartner = (index) => {
        setFormData(prev => ({
            ...prev,
            partners: prev.partners.filter((_, i) => i !== index)
        }));
    };

    const handleAddKeyAchievement = (partnerIndex) => {
        setFormData(prev => ({
            ...prev,
            partners: prev.partners.map((partner, i) => {
                if (i === partnerIndex) {
                    return {
                        ...partner,
                        keyAchievements: [...partner.keyAchievements, { en: '', per: '', ps: '' }]
                    };
                }
                return partner;
            })
        }));
    };

    const handleUpdateKeyAchievement = (partnerIndex, achievementIndex, lang, value) => {
        setFormData(prev => ({
            ...prev,
            partners: prev.partners.map((partner, i) => {
                if (i === partnerIndex) {
                    return {
                        ...partner,
                        keyAchievements: partner.keyAchievements.map((achievement, j) => {
                            if (j === achievementIndex) {
                                return { ...achievement, [lang]: value };
                            }
                            return achievement;
                        })
                    };
                }
                return partner;
            })
        }));
    };

    const handleRemoveKeyAchievement = (partnerIndex, achievementIndex) => {
        setFormData(prev => ({
            ...prev,
            partners: prev.partners.map((partner, i) => {
                if (i === partnerIndex) {
                    return {
                        ...partner,
                        keyAchievements: partner.keyAchievements.filter((_, j) => j !== achievementIndex)
                    };
                }
                return partner;
            })
        }));
    };

    const handleAddPartnershipBenefit = () => {
        setFormData(prev => ({
            ...prev,
            partnershipBenefits: [...prev.partnershipBenefits, {
                title: { en: '', per: '', ps: '' },
                description: { en: '', per: '', ps: '' },
                icon: 'fa-star',
                order: prev.partnershipBenefits.length
            }]
        }));
    };

    const handleUpdatePartnershipBenefit = (index, field, lang, value) => {
        setFormData(prev => ({
            ...prev,
            partnershipBenefits: prev.partnershipBenefits.map((benefit, i) => 
                i === index 
                    ? { 
                        ...benefit, 
                        [field]: field === 'icon' ? value : {
                            ...benefit[field],
                            [lang]: value
                        }
                    }
                    : benefit
            )
        }));
    };

    const handleRemovePartnershipBenefit = (index) => {
        setFormData(prev => ({
            ...prev,
            partnershipBenefits: prev.partnershipBenefits.filter((_, i) => i !== index)
        }));
    };

    const handleHeroImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setHeroImage(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewHero(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleImagesChange = (e) => {
        const files = Array.from(e.target.files);
        setImages(files);
        
        const newPreviews = files.map(file => {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewImages(prev => [...prev, reader.result]);
            };
            reader.readAsDataURL(file);
            return reader.result;
        });
    };

    const handlePartnerLogosChange = (e) => {
        const files = Array.from(e.target.files);
        setPartnerLogos(files);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);

        try {
            const token = localStorage.getItem('adminToken');
            const formDataToSend = new FormData();
            
            // Add form data
            formDataToSend.append('data', JSON.stringify(formData));
            
            // Add hero image if changed
            if (heroImage) {
                formDataToSend.append('heroImage', heroImage);
            }
            
            // Add additional images if changed
            images.forEach(image => {
                formDataToSend.append('images', image);
            });
            
            // Add partner logos if changed
            partnerLogos.forEach(logo => {
                formDataToSend.append('partnerLogos', logo);
            });

            const url = partnershipsData 
                ? `/bck/about/strategic-partnerships/${partnershipsData._id}`
                : '/bck/about/strategic-partnerships';
            
            const method = partnershipsData ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method: method,
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formDataToSend
            });

            const result = await response.json();

            if (result.success) {
                toast.success(partnershipsData ? 'Strategic partnerships updated successfully!' : 'Strategic partnerships created successfully!');
                setPartnershipsData(result.data);
            } else {
                toast.error(result.message || 'Failed to save strategic partnerships');
            }
        } catch (error) {
            toast.error('Error saving strategic partnerships');
            console.error('Error saving strategic partnerships:', error);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <AdminLayout>
                <div className="text-center">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3">Loading strategic partnerships data...</p>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="container-fluid">
                <div className="row">
                    <div className="col-12">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h2>Strategic Partnerships Management</h2>
                            <button 
                                className="btn btn-outline-secondary"
                                onClick={() => navigate('/admin')}
                            >
                                Back to Dashboard
                            </button>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="row">
                        {/* Basic Information */}
                        <div className="col-12">
                            <div className="card mb-4">
                                <div className="card-header">
                                    <h5>Basic Information</h5>
                                </div>
                                <div className="card-body">
                                    <div className="row">
                                        <div className="col-md-4">
                                            <label className="form-label">Title (English)</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={formData.title.en}
                                                onChange={(e) => handleInputChange('title', 'en', e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label">Title (Dari)</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={formData.title.per}
                                                onChange={(e) => handleInputChange('title', 'per', e.target.value)}
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label">Title (Pashto)</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={formData.title.ps}
                                                onChange={(e) => handleInputChange('title', 'ps', e.target.value)}
                                            />
                                        </div>
                                    </div>

                                    <div className="row mt-3">
                                        <div className="col-md-4">
                                            <label className="form-label">Status</label>
                                            <select
                                                className="form-control"
                                                value={formData.status}
                                                onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                                            >
                                                <option value="active">Active</option>
                                                <option value="inactive">Inactive</option>
                                                <option value="draft">Draft</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <div className="col-12">
                            <div className="card">
                                <div className="card-body">
                                    <button 
                                        type="submit" 
                                        className="btn btn-primary"
                                        disabled={saving}
                                    >
                                        {saving ? 'Saving...' : (partnershipsData ? 'Update Strategic Partnerships' : 'Create Strategic Partnerships')}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
};

export default StrategicPartnershipsAdmin;
