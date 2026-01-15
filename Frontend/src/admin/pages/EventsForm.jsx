import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getEventById, createEvent, updateEvent } from '../../services/events.service';
import { showSuccessToast, showErrorToast } from '../../utils/errorHandler';
import AdminLayout from '../layouts/AdminLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const EventsForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = !!id;
    const [loading, setLoading] = useState(isEdit);
    const [saving, setSaving] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    
    const [formData, setFormData] = useState({
        title: { en: '', per: '', ps: '' },
        description: { en: '', per: '', ps: '' },
        eventDate: '',
        eventTime: '',
        location: { en: '', per: '', ps: '' },
        status: 'upcoming',
        image: null,
        existingImage: null,
    });

    useEffect(() => {
        if (isEdit) loadEvent();
    }, [id]);

    const loadEvent = async () => {
        try {
            setLoading(true);
            const event = await getEventById(id);
            if (event) {
                const eventDateTime = event.eventDate ? new Date(event.eventDate) : new Date();
                setFormData({
                    title: event.title || { en: '', per: '', ps: '' },
                    description: event.description || { en: '', per: '', ps: '' },
                    eventDate: eventDateTime.toISOString().split('T')[0],
                    eventTime: eventDateTime.toTimeString().slice(0, 5),
                    location: event.location || { en: '', per: '', ps: '' },
                    status: event.status || 'upcoming',
                    image: null,
                    existingImage: event.image,
                });
            }
        } catch (error) {
            showErrorToast('Failed to load event');
            navigate('/admin/events');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (field, value, lang = null) => {
        if (lang) {
            setFormData(prev => ({ ...prev, [field]: { ...prev[field], [lang]: value } }));
        } else {
            setFormData(prev => ({ ...prev, [field]: value }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const token = localStorage.getItem('authToken');
            
            // Combine date and time into ISO string
            let eventDateISO = '';
            if (formData.eventDate) {
                if (formData.eventTime) {
                    eventDateISO = new Date(`${formData.eventDate}T${formData.eventTime}`).toISOString();
                } else {
                    eventDateISO = new Date(`${formData.eventDate}T00:00:00`).toISOString();
                }
            }
            
            const data = {
                title: formData.title,
                description: formData.description,
                eventDate: eventDateISO,
                location: formData.location,
                status: formData.status,
            };
            
            // Upload with progress reporting
            setUploadProgress(0);
            const progressCb = (p) => setUploadProgress(p);
            if (isEdit) {
                await updateEvent(id, data, formData.image, token, progressCb);
                showSuccessToast('Event updated successfully');
            } else {
                await createEvent(data, formData.image, token, progressCb);
                showSuccessToast('Event created successfully');
            }
            setUploadProgress(0);
            navigate('/admin/events');
        } catch (error) {
            showErrorToast(error.message || 'Failed to save event');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <AdminLayout><LoadingSpinner /></AdminLayout>;

    return (
        <AdminLayout>
            <div className="admin-events-form">
                <h1 style={{ fontSize: '28px', marginBottom: '30px', color: '#2c3e50' }}>
                    {isEdit ? 'Edit Event' : 'Create Event'}
                </h1>
                <form onSubmit={handleSubmit} style={{ backgroundColor: '#fff', padding: '30px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                    {/* Title - Multilingual */}
                    <div style={{ marginBottom: '24px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#2c3e50' }}>
                            <i className="fas fa-heading" style={{ marginRight: '8px', color: '#0f68bb' }}></i>
                            Title *
                        </label>
                        <input 
                            type="text" 
                            value={formData.title.en} 
                            onChange={(e) => handleChange('title', e.target.value, 'en')} 
                            placeholder="English Title" 
                            required 
                            style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', marginBottom: '10px', fontSize: '14px', transition: 'border-color 0.3s' }}
                            onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                            onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                        <input 
                            type="text" 
                            value={formData.title.per} 
                            onChange={(e) => handleChange('title', e.target.value, 'per')} 
                            placeholder="Dari Title" 
                            style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', marginBottom: '10px', fontSize: '14px', transition: 'border-color 0.3s' }}
                            onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                            onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                        <input 
                            type="text" 
                            value={formData.title.ps} 
                            onChange={(e) => handleChange('title', e.target.value, 'ps')} 
                            placeholder="Pashto Title" 
                            style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', transition: 'border-color 0.3s' }}
                            onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                            onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                    </div>

                    {/* Description - Multilingual */}
                    <div style={{ marginBottom: '24px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#2c3e50' }}>
                            <i className="fas fa-align-left" style={{ marginRight: '8px', color: '#0f68bb' }}></i>
                            Description *
                        </label>
                        <textarea
                            value={formData.description.en}
                            onChange={(e) => handleChange('description', e.target.value, 'en')}
                            placeholder="English Description"
                            required
                            rows="4"
                            style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', marginBottom: '10px', fontSize: '14px', resize: 'vertical', fontFamily: 'inherit', transition: 'border-color 0.3s' }}
                            onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                            onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                        <textarea
                            value={formData.description.per}
                            onChange={(e) => handleChange('description', e.target.value, 'per')}
                            placeholder="Dari Description"
                            rows="4"
                            style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', marginBottom: '10px', fontSize: '14px', resize: 'vertical', fontFamily: 'inherit', transition: 'border-color 0.3s' }}
                            onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                            onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                        <textarea
                            value={formData.description.ps}
                            onChange={(e) => handleChange('description', e.target.value, 'ps')}
                            placeholder="Pashto Description"
                            rows="4"
                            style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', resize: 'vertical', fontFamily: 'inherit', transition: 'border-color 0.3s' }}
                            onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                            onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                    </div>

                    {/* Event Date and Time */}
                    <div style={{ marginBottom: '24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#2c3e50' }}>
                                <i className="fas fa-calendar-alt" style={{ marginRight: '8px', color: '#0f68bb' }}></i>
                                Event Date *
                            </label>
                            <input 
                                type="date" 
                                value={formData.eventDate} 
                                onChange={(e) => handleChange('eventDate', e.target.value)} 
                                required 
                                style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', transition: 'border-color 0.3s' }}
                                onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#2c3e50' }}>
                                <i className="fas fa-clock" style={{ marginRight: '8px', color: '#0f68bb' }}></i>
                                Event Time
                            </label>
                            <input 
                                type="time" 
                                value={formData.eventTime} 
                                onChange={(e) => handleChange('eventTime', e.target.value)} 
                                style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', transition: 'border-color 0.3s' }}
                                onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                            />
                        </div>
                    </div>

                    {/* Location - Multilingual */}
                    <div style={{ marginBottom: '24px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#2c3e50' }}>
                            <i className="fas fa-map-marker-alt" style={{ marginRight: '8px', color: '#0f68bb' }}></i>
                            Location *
                        </label>
                        <input 
                            type="text" 
                            value={formData.location.en} 
                            onChange={(e) => handleChange('location', e.target.value, 'en')} 
                            placeholder="English Location (e.g., Kabul, Afghanistan)" 
                            required 
                            style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', marginBottom: '10px', fontSize: '14px', transition: 'border-color 0.3s' }}
                            onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                            onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                        <input 
                            type="text" 
                            value={formData.location.per} 
                            onChange={(e) => handleChange('location', e.target.value, 'per')} 
                            placeholder="Dari Location" 
                            style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', marginBottom: '10px', fontSize: '14px', transition: 'border-color 0.3s' }}
                            onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                            onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                        <input 
                            type="text" 
                            value={formData.location.ps} 
                            onChange={(e) => handleChange('location', e.target.value, 'ps')} 
                            placeholder="Pashto Location" 
                            style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', transition: 'border-color 0.3s' }}
                            onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                            onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                    </div>

                    {/* Status */}
                    <div style={{ marginBottom: '24px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#2c3e50' }}>
                            <i className="fas fa-info-circle" style={{ marginRight: '8px', color: '#0f68bb' }}></i>
                            Status *
                        </label>
                        <select
                            value={formData.status}
                            onChange={(e) => handleChange('status', e.target.value)}
                            required
                            style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', backgroundColor: '#fff', transition: 'border-color 0.3s' }}
                            onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                            onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        >
                            <option value="upcoming">Upcoming</option>
                            <option value="ongoing">Ongoing</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>

                    {/* Image Upload */}
                    <div style={{ marginBottom: '30px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#2c3e50' }}>
                            <i className="fas fa-image" style={{ marginRight: '8px', color: '#0f68bb' }}></i>
                            Event Image
                        </label>
                        {formData.existingImage && !formData.image && (
                            <div style={{ marginBottom: '15px' }}>
                                <p style={{ marginBottom: '8px', fontSize: '14px', color: '#666' }}>Current Image:</p>
                                <img 
                                    src={formData.existingImage.url || formData.existingImage} 
                                    alt="Current" 
                                    style={{ maxWidth: '300px', maxHeight: '200px', borderRadius: '8px', border: '2px solid #e5e7eb', objectFit: 'cover' }} 
                                />
                            </div>
                        )}
                        <div style={{ position: 'relative' }}>
                            <input 
                                type="file" 
                                accept="image/*" 
                                onChange={(e) => {
                                    const file = e.target.files[0];
                                    if (!file) return;
                                    if (!file.type.startsWith('image/')) {
                                        showErrorToast('Please select a valid image file');
                                        return;
                                    }
                                    const MAX_MB = 5;
                                    if (file.size > MAX_MB * 1024 * 1024) {
                                        showErrorToast(`Image must be under ${MAX_MB}MB`);
                                        return;
                                    }
                                    setFormData(prev => ({ ...prev, image: file }));
                                }} 
                                style={{ 
                                    width: '100%', 
                                    padding: '12px', 
                                    border: '2px solid #e5e7eb', 
                                    borderRadius: '8px', 
                                    fontSize: '14px',
                                    transition: 'border-color 0.3s',
                                    cursor: 'pointer'
                                }}
                                onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                            />
                            {formData.image && (
                                <p style={{ marginTop: '8px', fontSize: '13px', color: '#0f68bb' }}>
                                    <i className="fas fa-check-circle" style={{ marginRight: '5px' }}></i>
                                    Selected: {formData.image.name}
                                </p>
                            )}
                            {uploadProgress > 0 && uploadProgress < 100 && (
                                <div style={{ marginTop: '10px' }}>
                                    <div style={{ height: '8px', background: '#e5e7eb', borderRadius: '6px', overflow: 'hidden' }}>
                                        <div style={{ width: `${uploadProgress}%`, height: '100%', background: '#0f68bb' }} />
                                    </div>
                                    <p style={{ marginTop: '6px', fontSize: '13px', color: '#666' }}>{uploadProgress}%</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Form Actions */}
                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', paddingTop: '20px', borderTop: '1px solid #e5e7eb' }}>
                        <button 
                            type="button" 
                            onClick={() => navigate('/admin/events')} 
                            style={{ 
                                padding: '12px 24px', 
                                backgroundColor: '#95a5a6', 
                                color: '#fff', 
                                border: 'none', 
                                borderRadius: '8px', 
                                cursor: 'pointer',
                                fontSize: '14px',
                                fontWeight: '600',
                                transition: 'all 0.3s'
                            }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#7f8c8d'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = '#95a5a6'}
                        >
                            <i className="fas fa-times" style={{ marginRight: '8px' }}></i>
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            disabled={saving} 
                            style={{ 
                                padding: '12px 24px', 
                                backgroundColor: saving ? '#95a5a6' : '#0f68bb', 
                                color: '#fff', 
                                border: 'none', 
                                borderRadius: '8px', 
                                cursor: saving ? 'not-allowed' : 'pointer',
                                fontSize: '14px',
                                fontWeight: '600',
                                transition: 'all 0.3s',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}
                            onMouseEnter={(e) => {
                                if (!saving) e.target.style.backgroundColor = '#0d5ba0';
                            }}
                            onMouseLeave={(e) => {
                                if (!saving) e.target.style.backgroundColor = '#0f68bb';
                            }}
                        >
                            {saving ? (
                                <>
                                    <i className="fas fa-spinner fa-spin"></i>
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <i className="fas fa-save"></i>
                                    {isEdit ? 'Update Event' : 'Create Event'}
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
};

export default EventsForm;

