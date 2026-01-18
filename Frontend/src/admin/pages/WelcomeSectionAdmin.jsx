import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { get, post, put } from '../../services/apiClient';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const WelcomeSectionAdmin = () => {
    const { t } = useTranslation();
    const [welcomeData, setWelcomeData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [imageUploading, setImageUploading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    // Fetch welcome section data
    useEffect(() => {
        const fetchWelcomeData = async () => {
            try {
                const response = await get('/welcome-section');
                const result = response.data || response;
                
                if (result.success) {
                    setWelcomeData(result.data);
                } else {
                    setError('Failed to fetch welcome section data');
                }
            } catch (error) {
                setError('Error fetching welcome section data');
                console.error('Error:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchWelcomeData();
    }, []);

    const handleInputChange = (field, value) => {
        setWelcomeData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleMultilingualChange = (field, lang, value) => {
        setWelcomeData(prev => ({
            ...prev,
            [field]: {
                ...(prev?.[field] || {}),
                [lang]: value
            }
        }));
    };

    const handleStatisticsChange = (field, value) => {
        setWelcomeData(prev => ({
            ...prev,
            statistics: {
                ...(prev?.statistics || {}),
                [field]: value
            }
        }));
    };

    const handleImageUpload = async (file) => {
        if (!file) return;

        setImageUploading(true);
        setError('');

        try {
            const formData = new FormData();
            formData.append('image', file);

            const response = await fetch('https://backend.mmo.org.af/bck/welcome-section/upload-image', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`
                },
                body: formData
            });
            
            const result = await response.json();
            
            if (result.success) {
                setWelcomeData(prev => ({
                    ...prev,
                    image: result.data
                }));
                setMessage('Image uploaded successfully');
            } else {
                setError('Failed to upload image');
            }
        } catch (error) {
            setError('Error uploading image');
            console.error('Upload error:', error);
        } finally {
            setImageUploading(false);
        }
    };

    const handleDeleteImage = async () => {
        if (!welcomeData?.image) return;

        try {
            const response = await fetch('https://backend.mmo.org.af/bck/welcome-section/delete-image', {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`
                }
            });
            
            const result = await response.json();
            
            if (result.success) {
                setWelcomeData(prev => ({
                    ...prev,
                    image: null
                }));
                setMessage('Image deleted successfully');
            } else {
                setError('Failed to delete image');
            }
        } catch (error) {
            setError('Error deleting image');
            console.error('Delete error:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError('');

        try {
            const method = welcomeData?._id ? 'put' : 'post';
            const response = await method === 'put' ? put('/welcome-section', welcomeData) : post('/welcome-section', welcomeData);

            const result = response.data || response;
            
            if (result.success) {
                setMessage(result.message);
                setWelcomeData(result.data);
            } else {
                setError('Failed to save welcome section');
            }
        } catch (error) {
            setError('Error saving welcome section');
            console.error('Update error:', error);
        } finally {
            setSaving(false);
        }
    };

    const getMultilingualValue = (field, lang) => {
        return welcomeData?.[field]?.[lang] || '';
    };

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
                <LoadingSpinner />
            </div>
        );
    }

    return (
        <div className="container-fluid py-4">
            <div className="row">
                <div className="col-12">
                    <h2 className="mb-4">Welcome Section Management</h2>
                    
                    {message && (
                        <div className="alert alert-success" role="alert">
                            {message}
                        </div>
                    )}
                    
                    {error && (
                        <div className="alert alert-danger" role="alert">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        {/* Image Upload Section */}
                        <div className="card mb-4">
                            <div className="card-header">
                                <h5 className="mb-0">Section Image</h5>
                            </div>
                            <div className="card-body">
                                {welcomeData?.image ? (
                                    <div className="row">
                                        <div className="col-md-8">
                                            <img 
                                                src={welcomeData.image.url} 
                                                alt="Welcome section" 
                                                className="img-fluid rounded"
                                                style={{ maxHeight: '200px' }}
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <div className="d-flex flex-column gap-2">
                                                <button
                                                    type="button"
                                                    className="btn btn-danger"
                                                    onClick={handleDeleteImage}
                                                    disabled={imageUploading}
                                                >
                                                    <i className="fas fa-trash me-2"></i>
                                                    Delete Image
                                                </button>
                                                
                                                {welcomeData.image.title && (
                                                    <div className="small text-muted">
                                                        <strong>Current Title:</strong> {getMultilingualValue('image', 'en')}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center">
                                        <p className="text-muted">No image uploaded yet</p>
                                    </div>
                                )}
                                
                                <div className="mt-3">
                                    <label className="form-label">Upload New Image</label>
                                    <input
                                        type="file"
                                        className="form-control"
                                        accept="image/*"
                                        onChange={(e) => handleImageUpload(e.target.files[0])}
                                        disabled={imageUploading}
                                    />
                                    </div>
                            </div>
                        </div>

                        {/* Title Section */}
                        <div className="card mb-4">
                            <div className="card-header">
                                <h5 className="mb-0">Title</h5>
                            </div>
                            <div className="card-body">
                                <div className="row">
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">English</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={getMultilingualValue('title', 'en')}
                                            onChange={(e) => handleMultilingualChange('title', 'en', e.target.value)}
                                            placeholder="Enter title in English"
                                        />
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Dari</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={getMultilingualValue('title', 'per')}
                                            onChange={(e) => handleMultilingualChange('title', 'per', e.target.value)}
                                            placeholder="Enter title in Dari"
                                        />
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Pashto</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={getMultilingualValue('title', 'ps')}
                                            onChange={(e) => handleMultilingualChange('title', 'ps', e.target.value)}
                                            placeholder="Enter title in Pashto"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Subtitle Section */}
                        <div className="card mb-4">
                            <div className="card-header">
                                <h5 className="mb-0">Subtitle</h5>
                            </div>
                            <div className="card-body">
                                <div className="row">
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">English</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={getMultilingualValue('subtitle', 'en')}
                                            onChange={(e) => handleMultilingualChange('subtitle', 'en', e.target.value)}
                                            placeholder="Enter subtitle in English"
                                        />
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Dari</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={getMultilingualValue('subtitle', 'per')}
                                            onChange={(e) => handleMultilingualChange('subtitle', 'per', e.target.value)}
                                            placeholder="Enter subtitle in Dari"
                                        />
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Pashto</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={getMultilingualValue('subtitle', 'ps')}
                                            onChange={(e) => handleMultilingualChange('subtitle', 'ps', e.target.value)}
                                            placeholder="Enter subtitle in Pashto"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Description Section */}
                        <div className="card mb-4">
                            <div className="card-header">
                                <h5 className="mb-0">Description</h5>
                            </div>
                            <div className="card-body">
                                <div className="row">
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">English</label>
                                        <textarea
                                            className="form-control"
                                            rows="4"
                                            value={getMultilingualValue('description', 'en')}
                                            onChange={(e) => handleMultilingualChange('description', 'en', e.target.value)}
                                            placeholder="Enter description in English"
                                        />
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Dari</label>
                                        <textarea
                                            className="form-control"
                                            rows="4"
                                            value={getMultilingualValue('description', 'per')}
                                            onChange={(e) => handleMultilingualChange('description', 'per', e.target.value)}
                                            placeholder="Enter description in Dari"
                                        />
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Pashto</label>
                                        <textarea
                                            className="form-control"
                                            rows="4"
                                            value={getMultilingualValue('description', 'ps')}
                                            onChange={(e) => handleMultilingualChange('description', 'ps', e.target.value)}
                                            placeholder="Enter description in Pashto"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Quote Section */}
                        <div className="card mb-4">
                            <div className="card-header">
                                <h5 className="mb-0">Quote</h5>
                            </div>
                            <div className="card-body">
                                <div className="row">
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">English</label>
                                        <textarea
                                            className="form-control"
                                            rows="3"
                                            value={getMultilingualValue('quote', 'en')}
                                            onChange={(e) => handleMultilingualChange('quote', 'en', e.target.value)}
                                            placeholder="Enter quote in English"
                                        />
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Dari</label>
                                        <textarea
                                            className="form-control"
                                            rows="3"
                                            value={getMultilingualValue('quote', 'per')}
                                            onChange={(e) => handleMultilingualChange('quote', 'per', e.target.value)}
                                            placeholder="Enter quote in Dari"
                                        />
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Pashto</label>
                                        <textarea
                                            className="form-control"
                                            rows="3"
                                            value={getMultilingualValue('quote', 'ps')}
                                            onChange={(e) => handleMultilingualChange('quote', 'ps', e.target.value)}
                                            placeholder="Enter quote in Pashto"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Statistics Section */}
                        <div className="card mb-4">
                            <div className="card-header">
                                <h5 className="mb-0">Statistics</h5>
                            </div>
                            <div className="card-body">
                                <div className="row">
                                    <div className="col-md-3 mb-3">
                                        <label className="form-label">Years of Experience</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={welcomeData?.statistics?.yearsExperience || ''}
                                            onChange={(e) => handleStatisticsChange('yearsExperience', e.target.value)}
                                            placeholder="e.g., 14+"
                                        />
                                    </div>
                                    <div className="col-md-3 mb-3">
                                        <label className="form-label">Provinces</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={welcomeData?.statistics?.provinces || ''}
                                            onChange={(e) => handleStatisticsChange('provinces', e.target.value)}
                                            placeholder="e.g., 34"
                                        />
                                    </div>
                                    <div className="col-md-3 mb-3">
                                        <label className="form-label">Projects Count</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={welcomeData?.statistics?.projectsCount || ''}
                                            onChange={(e) => handleStatisticsChange('projectsCount', e.target.value)}
                                            placeholder="e.g., 50+"
                                        />
                                    </div>
                                    <div className="col-md-3 mb-3">
                                        <label className="form-label">Beneficiaries</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={welcomeData?.statistics?.beneficiaries || ''}
                                            onChange={(e) => handleStatisticsChange('beneficiaries', e.target.value)}
                                            placeholder="e.g., 225k+"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <div className="d-flex justify-content-end">
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={saving}
                            >
                                {saving ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <i className="fas fa-save me-2"></i>
                                        Save Changes
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default WelcomeSectionAdmin;
