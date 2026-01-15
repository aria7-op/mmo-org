/**
 * Event Form Content Component
 * Form content for create/edit event (used in modal)
 */

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { showErrorToast, showSuccessToast } from '../../../utils/errorHandler';
import { sanitizeByType } from '../../../utils/inputSanitizer';

const EventFormContent = ({ formData: initialFormData, isEdit, onSave, onCancel, loading: saving }) => {
    const { i18n, t } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    const LANGS = [
        { key: 'en', label: 'English' },
        { key: 'per', label: 'Dari' },
        { key: 'ps', label: 'Pashto' },
    ];
    const initialLang = i18n.language === 'dr' ? 'per' : (i18n.language === 'ps' ? 'ps' : 'en');
    const [activeLang, setActiveLang] = useState(initialLang);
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
        if (initialFormData) {
            const eventDateTime = initialFormData.eventDate ? new Date(initialFormData.eventDate) : new Date();
            setFormData({
                title: initialFormData.title || { en: '', per: '', ps: '' },
                description: initialFormData.description || { en: '', per: '', ps: '' },
                eventDate: eventDateTime.toISOString().split('T')[0],
                eventTime: eventDateTime.toTimeString().slice(0, 5),
                location: initialFormData.location || { en: '', per: '', ps: '' },
                status: initialFormData.status || 'upcoming',
                image: null,
                existingImage: initialFormData.image,
            });
        }
    }, [initialFormData]);

    const handleChange = (field, value, lang = null) => {
        const fieldType = field === 'description' ? 'textarea' : 'text';
        const sanitizedValue = sanitizeByType(value, fieldType);

        if (lang) {
            setFormData(prev => ({ ...prev, [field]: { ...prev[field], [lang]: sanitizedValue } }));
        } else {
            setFormData(prev => ({ ...prev, [field]: sanitizedValue }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.title.en || !formData.description.en || !formData.eventDate || !formData.location.en) {
            showErrorToast('Please fill in all required fields');
            return;
        }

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

        try {
            await onSave(data, formData.image);
            // Modal will close automatically on success
        } catch (error) {
            showErrorToast(error.message || 'Failed to save event');
            throw error; // Re-throw to prevent modal from closing on error
        }
    };

    return (
        <form onSubmit={handleSubmit} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
            {/* Language selector */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                {LANGS.map(l => (
                    <button
                        key={l.key}
                        type="button"
                        onClick={() => setActiveLang(l.key)}
                        style={{
                            padding: '6px 10px',
                            borderRadius: 16,
                            border: '1px solid ' + (activeLang === l.key ? '#0f68bb' : '#e5e7eb'),
                            background: activeLang === l.key ? '#e9f2fb' : '#fff',
                            color: activeLang === l.key ? '#0f68bb' : '#334155',
                            cursor: 'pointer',
                            fontSize: 12,
                            fontWeight: 600,
                        }}
                    >{l.label}</button>
                ))}
            </div>

            {/* Title - Multilingual (single-field per selected language) */}
            <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                    <i className="fas fa-heading" style={{ color: '#0f68bb' }}></i>
                    <span>{t('admin.title','Title')} *</span>
                </label>
                <input 
                    type="text" 
                    value={formData.title?.[activeLang] || ''} 
                    onChange={(e) => handleChange('title', e.target.value, activeLang)} 
                    placeholder={activeLang === 'en' ? t('admin.englishTitle','English Title') : activeLang === 'per' ? t('admin.dariTitle','Dari Title') : t('admin.pashtoTitle','Pashto Title')} 
                    required={activeLang === 'en'} 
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

            {/* Description - Multilingual (single-field per selected language) */}
            <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                    <i className="fas fa-align-left" style={{ color: '#0f68bb' }}></i>
                    <span>{t('admin.description','Description')} *</span>
                </label>
                <textarea
                    value={formData.description?.[activeLang] || ''}
                    onChange={(e) => handleChange('description', e.target.value, activeLang)}
                    placeholder={activeLang === 'en' ? t('admin.englishDescription','English Description') : activeLang === 'per' ? t('admin.dariDescription','Dari Description') : t('admin.pashtoDescription','Pashto Description')}
                    required={activeLang === 'en'}
                    rows="4"
                    style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', marginBottom: '10px', fontSize: '14px', resize: 'vertical', fontFamily: 'inherit', transition: 'border-color 0.3s' }}
                    onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
            </div>

            {/* Event Date and Time */}
            <div style={{ marginBottom: '24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
                <div>
                    <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                        <i className="fas fa-calendar-alt" style={{ color: '#0f68bb' }}></i>
                        <span>Event Date *</span>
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
                    <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                        <i className="fas fa-clock" style={{ color: '#0f68bb' }}></i>
                        <span>Event Time</span>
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
                <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                    <i className="fas fa-map-marker-alt" style={{ color: '#0f68bb' }}></i>
                    <span>Location *</span>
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
                <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                    <i className="fas fa-info-circle" style={{ color: '#0f68bb' }}></i>
                    <span>Status *</span>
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
                <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                    <i className="fas fa-image" style={{ color: '#0f68bb' }}></i>
                    <span>Event Image</span>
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
                        onChange={(e) => setFormData(prev => ({ ...prev, image: e.target.files[0] }))} 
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
                        <p style={{ marginTop: '8px', fontSize: '13px', color: '#0f68bb', display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <i className="fas fa-check-circle"></i>
                            <span>Selected: {formData.image.name}</span>
                        </p>
                    )}
                </div>
            </div>

            {/* Form Actions */}
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', paddingTop: '20px', borderTop: '1px solid #e5e7eb', flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                <button 
                    type="button" 
                    onClick={onCancel}
                    disabled={saving}
                    style={{ 
                        padding: '12px 24px', 
                        backgroundColor: '#95a5a6', 
                        color: '#fff', 
                        border: 'none', 
                        borderRadius: '8px', 
                        cursor: saving ? 'not-allowed' : 'pointer',
                        fontSize: '14px',
                        fontWeight: '600',
                        transition: 'all 0.3s',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        flexDirection: isRTL ? 'row-reverse' : 'row'
                    }}
                    onMouseEnter={(e) => {
                        if (!saving) e.target.style.backgroundColor = '#7f8c8d';
                    }}
                    onMouseLeave={(e) => {
                        if (!saving) e.target.style.backgroundColor = '#95a5a6';
                    }}
                >
                    <i className="fas fa-times"></i>
                    <span>Cancel</span>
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
                        gap: '8px',
                        flexDirection: isRTL ? 'row-reverse' : 'row'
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
                            <span>Saving...</span>
                        </>
                    ) : (
                        <>
                            <i className="fas fa-save"></i>
                            <span>{isEdit ? 'Update Event' : 'Create Event'}</span>
                        </>
                    )}
                </button>
            </div>
        </form>
    );
};

export default EventFormContent;

