import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import AdminLayout from '../layouts/AdminLayout';

const CoverageAreaAdmin = () => {
    const navigate = useNavigate();
    const [coverageData, setCoverageData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        title: { en: '', per: '', ps: '' },
        subtitle: { en: '', per: '', ps: '' },
        introduction: { en: '', per: '', ps: '' },
        coverageStatistics: {
            totalProvinces: 0,
            totalDistricts: 0,
            totalVillages: 0,
            totalBeneficiaries: 0,
            totalSchools: 0,
            totalClinics: 0
        },
        provinces: [],
        programFocus: [],
        impactStories: [],
        futureExpansion: { en: '', per: '', ps: '' },
        status: 'active'
    });
    const [heroImage, setHeroImage] = useState(null);
    const [mapImage, setMapImage] = useState(null);
    const [images, setImages] = useState([]);
    const [previewHero, setPreviewHero] = useState(null);
    const [previewMap, setPreviewMap] = useState(null);
    const [previewImages, setPreviewImages] = useState([]);

    useEffect(() => {
        fetchCoverageData();
    }, []);

    const fetchCoverageData = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('adminToken');
            const response = await fetch('https://backend.mmo.org.af/bck/about/coverage-area', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            
            if (result.success && result.data) {
                setCoverageData(result.data);
                setFormData({
                    title: result.data.title || { en: '', per: '', ps: '' },
                    subtitle: result.data.subtitle || { en: '', per: '', ps: '' },
                    introduction: result.data.introduction || { en: '', per: '', ps: '' },
                    coverageStatistics: result.data.coverageStatistics || {
                        totalProvinces: 0,
                        totalDistricts: 0,
                        totalVillages: 0,
                        totalBeneficiaries: 0,
                        totalSchools: 0,
                        totalClinics: 0
                    },
                    provinces: result.data.provinces || [],
                    programFocus: result.data.programFocus || [],
                    impactStories: result.data.impactStories || [],
                    futureExpansion: result.data.futureExpansion || { en: '', per: '', ps: '' },
                    status: result.data.status || 'active'
                });
                setPreviewHero(result.data.heroImageUrl || null);
                setPreviewMap(result.data.mapImageUrl || null);
                setPreviewImages(result.data.images || []);
            }
        } catch (error) {
            toast.error('Failed to load coverage area data');
            console.error('Error fetching coverage area data:', error);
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

    const handleStatisticsChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            coverageStatistics: {
                ...prev.coverageStatistics,
                [field]: parseInt(value) || 0
            }
        }));
    };

    const handleAddProvince = () => {
        setFormData(prev => ({
            ...prev,
            provinces: [...prev.provinces, {
                name: { en: '', per: '', ps: '' },
                capital: { en: '', per: '', ps: '' },
                description: { en: '', per: '', ps: '' },
                population: 0,
                area: 0,
                districts: 0,
                villages: 0,
                beneficiaries: 0,
                programs: [],
                challenges: [],
                achievements: [],
                mapCoordinates: { latitude: 0, longitude: 0 },
                status: 'active',
                coveragePercentage: 0,
                order: prev.provinces.length
            }]
        }));
    };

    const handleUpdateProvince = (index, field, lang, value) => {
        setFormData(prev => ({
            ...prev,
            provinces: prev.provinces.map((province, i) => {
                if (i === index) {
                    if (field.startsWith('mapCoordinates.')) {
                        const coordField = field.split('.')[1];
                        return {
                            ...province,
                            mapCoordinates: {
                                ...province.mapCoordinates,
                                [coordField]: parseFloat(value) || 0
                            }
                        };
                    } else if (field === 'population' || field === 'area' || field === 'districts' || field === 'villages' || field === 'beneficiaries' || field === 'coveragePercentage' || field === 'status') {
                        return { ...province, [field]: field === 'status' ? value : (parseInt(value) || 0) };
                    } else if (field === 'programs') {
                        return { ...province, [field]: value };
                    } else if (field === 'challenges' || field === 'achievements') {
                        return { ...province, [field]: value };
                    } else {
                        return {
                            ...province,
                            [field]: {
                                ...province[field],
                                [lang]: value
                            }
                        };
                    }
                }
                return province;
            })
        }));
    };

    const handleRemoveProvince = (index) => {
        setFormData(prev => ({
            ...prev,
            provinces: prev.provinces.filter((_, i) => i !== index)
        }));
    };

    const handleAddChallenge = (provinceIndex) => {
        setFormData(prev => ({
            ...prev,
            provinces: prev.provinces.map((province, i) => {
                if (i === provinceIndex) {
                    return {
                        ...province,
                        challenges: [...province.challenges, { en: '', per: '', ps: '' }]
                    };
                }
                return province;
            })
        }));
    };

    const handleUpdateChallenge = (provinceIndex, challengeIndex, lang, value) => {
        setFormData(prev => ({
            ...prev,
            provinces: prev.provinces.map((province, i) => {
                if (i === provinceIndex) {
                    return {
                        ...province,
                        challenges: province.challenges.map((challenge, j) => {
                            if (j === challengeIndex) {
                                return { ...challenge, [lang]: value };
                            }
                            return challenge;
                        })
                    };
                }
                return province;
            })
        }));
    };

    const handleRemoveChallenge = (provinceIndex, challengeIndex) => {
        setFormData(prev => ({
            ...prev,
            provinces: prev.provinces.map((province, i) => {
                if (i === provinceIndex) {
                    return {
                        ...province,
                        challenges: province.challenges.filter((_, j) => j !== challengeIndex)
                    };
                }
                return province;
            })
        }));
    };

    const handleAddAchievement = (provinceIndex) => {
        setFormData(prev => ({
            ...prev,
            provinces: prev.provinces.map((province, i) => {
                if (i === provinceIndex) {
                    return {
                        ...province,
                        achievements: [...province.achievements, { en: '', per: '', ps: '' }]
                    };
                }
                return province;
            })
        }));
    };

    const handleUpdateAchievement = (provinceIndex, achievementIndex, lang, value) => {
        setFormData(prev => ({
            ...prev,
            provinces: prev.provinces.map((province, i) => {
                if (i === provinceIndex) {
                    return {
                        ...province,
                        achievements: province.achievements.map((achievement, j) => {
                            if (j === achievementIndex) {
                                return { ...achievement, [lang]: value };
                            }
                            return achievement;
                        })
                    };
                }
                return province;
            })
        }));
    };

    const handleRemoveAchievement = (provinceIndex, achievementIndex) => {
        setFormData(prev => ({
            ...prev,
            provinces: prev.provinces.map((province, i) => {
                if (i === provinceIndex) {
                    return {
                        ...province,
                        achievements: province.achievements.filter((_, j) => j !== achievementIndex)
                    };
                }
                return province;
            })
        }));
    };

    const handleAddProgramFocus = () => {
        setFormData(prev => ({
            ...prev,
            programFocus: [...prev.programFocus, {
                name: { en: '', per: '', ps: '' },
                description: { en: '', per: '', ps: '' },
                icon: 'fa-star',
                color: '#667eea',
                order: prev.programFocus.length
            }]
        }));
    };

    const handleUpdateProgramFocus = (index, field, lang, value) => {
        setFormData(prev => ({
            ...prev,
            programFocus: prev.programFocus.map((focus, i) => 
                i === index 
                    ? { 
                        ...focus, 
                        [field]: field === 'icon' || field === 'color' ? value : {
                            ...focus[field],
                            [lang]: value
                        }
                    }
                    : focus
            )
        }));
    };

    const handleRemoveProgramFocus = (index) => {
        setFormData(prev => ({
            ...prev,
            programFocus: prev.programFocus.filter((_, i) => i !== index)
        }));
    };

    const handleAddImpactStory = () => {
        setFormData(prev => ({
            ...prev,
            impactStories: [...prev.impactStories, {
                title: { en: '', per: '', ps: '' },
                story: { en: '', per: '', ps: '' },
                location: { en: '', per: '', ps: '' },
                category: 'success',
                date: new Date(),
                featured: false,
                order: prev.impactStories.length
            }]
        }));
    };

    const handleUpdateImpactStory = (index, field, lang, value) => {
        setFormData(prev => ({
            ...prev,
            impactStories: prev.impactStories.map((story, i) => {
                if (i === index) {
                    if (field === 'category' || field === 'featured' || field === 'date') {
                        return { ...story, [field]: field === 'date' ? new Date(value) : (field === 'featured' ? JSON.parse(value) : value) };
                    } else {
                        return {
                            ...story,
                            [field]: {
                                ...story[field],
                                [lang]: value
                            }
                        };
                    }
                }
                return story;
            })
        }));
    };

    const handleRemoveImpactStory = (index) => {
        setFormData(prev => ({
            ...prev,
            impactStories: prev.impactStories.filter((_, i) => i !== index)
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

    const handleMapImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setMapImage(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewMap(reader.result);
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
            
            // Add map image if changed
            if (mapImage) {
                formDataToSend.append('mapImage', mapImage);
            }
            
            // Add additional images if changed
            images.forEach(image => {
                formDataToSend.append('images', image);
            });

            const url = coverageData 
                ? `https://backend.mmo.org.af/bck/about/coverage-area/${coverageData._id}`
                : 'https://backend.mmo.org.af/bck/about/coverage-area';
            
            const method = coverageData ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method: method,
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formDataToSend
            });

            const result = await response.json();

            if (result.success) {
                toast.success(coverageData ? 'Coverage area updated successfully!' : 'Coverage area created successfully!');
                setCoverageData(result.data);
            } else {
                toast.error(result.message || 'Failed to save coverage area');
            }
        } catch (error) {
            toast.error('Error saving coverage area');
            console.error('Error saving coverage area:', error);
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
                    <p className="mt-3">Loading coverage area data...</p>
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
                            <h2>Coverage Area Management</h2>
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

                        {/* Coverage Statistics */}
                        <div className="col-12">
                            <div className="card mb-4">
                                <div className="card-header">
                                    <h5>Coverage Statistics</h5>
                                </div>
                                <div className="card-body">
                                    <div className="row">
                                        <div className="col-md-2">
                                            <label className="form-label">Total Provinces</label>
                                            <input
                                                type="number"
                                                className="form-control"
                                                value={formData.coverageStatistics.totalProvinces}
                                                onChange={(e) => handleStatisticsChange('totalProvinces', e.target.value)}
                                                min="0"
                                            />
                                        </div>
                                        <div className="col-md-2">
                                            <label className="form-label">Total Districts</label>
                                            <input
                                                type="number"
                                                className="form-control"
                                                value={formData.coverageStatistics.totalDistricts}
                                                onChange={(e) => handleStatisticsChange('totalDistricts', e.target.value)}
                                                min="0"
                                            />
                                        </div>
                                        <div className="col-md-2">
                                            <label className="form-label">Total Villages</label>
                                            <input
                                                type="number"
                                                className="form-control"
                                                value={formData.coverageStatistics.totalVillages}
                                                onChange={(e) => handleStatisticsChange('totalVillages', e.target.value)}
                                                min="0"
                                            />
                                        </div>
                                        <div className="col-md-2">
                                            <label className="form-label">Total Beneficiaries</label>
                                            <input
                                                type="number"
                                                className="form-control"
                                                value={formData.coverageStatistics.totalBeneficiaries}
                                                onChange={(e) => handleStatisticsChange('totalBeneficiaries', e.target.value)}
                                                min="0"
                                            />
                                        </div>
                                        <div className="col-md-2">
                                            <label className="form-label">Total Schools</label>
                                            <input
                                                type="number"
                                                className="form-control"
                                                value={formData.coverageStatistics.totalSchools}
                                                onChange={(e) => handleStatisticsChange('totalSchools', e.target.value)}
                                                min="0"
                                            />
                                        </div>
                                        <div className="col-md-2">
                                            <label className="form-label">Total Clinics</label>
                                            <input
                                                type="number"
                                                className="form-control"
                                                value={formData.coverageStatistics.totalClinics}
                                                onChange={(e) => handleStatisticsChange('totalClinics', e.target.value)}
                                                min="0"
                                            />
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
                                        {saving ? 'Saving...' : (coverageData ? 'Update Coverage Area' : 'Create Coverage Area')}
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

export default CoverageAreaAdmin;
