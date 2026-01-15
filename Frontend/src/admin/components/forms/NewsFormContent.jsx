/**
 * News Form Content Component
 * Form content for create/edit news (used in modal)
 */

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { showErrorToast } from '../../../utils/errorHandler';
import { getImageUrlFromObject } from '../../../utils/apiUtils';
import { sanitizeByType } from '../../../utils/inputSanitizer';

const NewsFormContent = ({ formData: initialFormData, isEdit, onSave, onCancel, loading: saving, onDraftChange, draftData }) => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    const [formData, setFormData] = useState({
        title: { en: '', per: '', ps: '' },
        summary: { en: '', per: '', ps: '' },
        content: { en: '', per: '', ps: '' },
        status: 'Draft',
        category: { en: 'General', per: 'عمومی', ps: 'عمومي' },
        tags: '',
        image: null,
        existingImage: null,
    });

    // Language selector states
    const [selectedLanguages, setSelectedLanguages] = useState({
        title: 'en',
        summary: 'en',
        content: 'en',
        category: 'en'
    });

    useEffect(() => {
        if (initialFormData && Object.keys(initialFormData).length > 0) {
            let categoryValue = initialFormData.category;
            // Handle multilingual category
            if (categoryValue && typeof categoryValue === 'object' && categoryValue.en) {
                categoryValue = categoryValue;
            } else if (!categoryValue) {
                categoryValue = { en: 'General', per: 'عمومی', ps: 'عمومي' };
            }

            setFormData({
                title: initialFormData.title || { en: '', per: '', ps: '' },
                summary: initialFormData.summary || { en: '', per: '', ps: '' },
                content: initialFormData.content || { en: '', per: '', ps: '' },
                status: initialFormData.status || 'Draft',
                category: categoryValue,
                tags: Array.isArray(initialFormData.tags) ? initialFormData.tags.join(', ') : (typeof initialFormData.tags === 'string' ? initialFormData.tags : ''),
                image: null,
                existingImage: initialFormData.image,
            });
        }
    }, [initialFormData]);

    const handleChange = (field, value, lang = null) => {
        let fieldType = 'text';
        if (field === 'summary' || field === 'content') {
            fieldType = 'textarea';
        }
        const sanitizedValue = sanitizeByType(value, fieldType);

        if (lang) {
            setFormData(prev => ({ ...prev, [field]: { ...prev[field], [lang]: sanitizedValue } }));
        } else {
            setFormData(prev => ({ ...prev, [field]: sanitizedValue }));
        }
    };

    const handleLanguageChange = (field, lang) => {
        setSelectedLanguages(prev => ({ ...prev, [field]: lang }));
    };

    const handleFileChange = (e) => {
        setFormData(prev => ({ ...prev, image: e.target.files[0] }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.title.en || !formData.summary.en || !formData.content.en) {
            showErrorToast('Please fill in all required fields');
            return;
        }

        const data = {
            title: formData.title,
            summary: formData.summary,
            content: formData.content,
            status: formData.status,
            category: formData.category, // Already multilingual object { en, per, ps }
            tags: formData.tags.split(',').map(t => t.trim()).filter(t => t),
        };

        try {
            await onSave(data, formData.image);
        } catch (error) {
            showErrorToast(error.message || 'Failed to save news');
            throw error;
        }
    };

    return (
        <form onSubmit={handleSubmit} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
            <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', 
                gap: '24px',
                marginBottom: '24px'
            }}>
                {/* Title - Single Input with Language Selector */}
                <div style={{ marginBottom: '24px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                        <i className="fas fa-heading" style={{ color: '#0f68bb' }}></i>
                        <span>{t('admin.title')} *</span>
                    </label>
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                        <select
                            value={selectedLanguages.title}
                            onChange={(e) => handleLanguageChange('title', e.target.value)}
                            style={{
                                padding: '10px 12px',
                                border: '2px solid #e5e7eb',
                                borderRadius: '8px',
                                fontSize: '13px',
                                fontWeight: '500',
                                backgroundColor: '#fff',
                                cursor: 'pointer',
                                width: '120px',
                                height: '44px',
                                flexShrink: '0',
                                alignSelf: 'flex-start',
                                transition: 'all 0.2s',
                                boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                            }}
                            onFocus={(e) => {
                                e.target.style.borderColor = '#3b82f6';
                                e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                            }}
                            onBlur={(e) => {
                                e.target.style.borderColor = '#e5e7eb';
                                e.target.style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)';
                            }}
                        >
                            <option value="en">English</option>
                            <option value="per">Dari</option>
                            <option value="ps">Pashto</option>
                        </select>
                        <input 
                            type="text" 
                            value={formData.title[selectedLanguages.title]} 
                            onChange={(e) => handleChange('title', e.target.value, selectedLanguages.title)} 
                            placeholder={`${selectedLanguages.title === 'en' ? 'English' : selectedLanguages.title === 'per' ? 'Dari' : 'Pashto'} Title`}
                            required 
                            style={{ 
                                flex: 1,
                                padding: '10px 14px', 
                                border: '2px solid #e5e7eb', 
                                borderRadius: '8px', 
                                fontSize: '14px',
                                fontWeight: '400',
                                transition: 'all 0.2s',
                                boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                            }}
                            onFocus={(e) => {
                                e.target.style.borderColor = '#3b82f6';
                                e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                            }}
                            onBlur={(e) => {
                                e.target.style.borderColor = '#e5e7eb';
                                e.target.style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)';
                            }}
                        />
                    </div>
                    <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                        Current: {selectedLanguages.title === 'en' ? 'English' : selectedLanguages.title === 'per' ? 'Dari' : 'Pashto'} - 
                        {formData.title.en && ' EN: ✓'}{formData.title.per && ' DR: ✓'}{formData.title.ps && ' PS: ✓'}
                    </div>
                </div>

                {/* Status */}
                <div style={{ marginBottom: '24px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                        <i className="fas fa-info-circle" style={{ color: '#0f68bb' }}></i>
                        <span>{t('admin.status')} *</span>
                    </label>
                    <select
                        value={formData.status}
                        onChange={(e) => handleChange('status', e.target.value)}
                        required
                        style={{ 
                            width: '100%', 
                            padding: '10px 14px', 
                            border: '2px solid #e5e7eb', 
                            borderRadius: '8px', 
                            fontSize: '14px', 
                            fontWeight: '400',
                            backgroundColor: '#fff', 
                            transition: 'all 0.2s',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                        }}
                        onFocus={(e) => {
                            e.target.style.borderColor = '#3b82f6';
                            e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                        }}
                        onBlur={(e) => {
                            e.target.style.borderColor = '#e5e7eb';
                            e.target.style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)';
                        }}
                    >
                        <option value="Draft">{t('admin.draft')}</option>
                        <option value="Published">{t('admin.published')}</option>
                        <option value="Archived">{t('admin.archived')}</option>
                    </select>
                </div>
            </div>

            <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', 
                gap: '24px',
                marginBottom: '24px'
            }}>
                {/* Summary - Single Input with Language Selector */}
                <div style={{ marginBottom: '24px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                        <i className="fas fa-align-left" style={{ color: '#0f68bb' }}></i>
                        <span>Summary *</span>
                    </label>
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                        <select
                            value={selectedLanguages.summary}
                            onChange={(e) => handleLanguageChange('summary', e.target.value)}
                            style={{
                                padding: '10px 12px',
                                border: '2px solid #e5e7eb',
                                borderRadius: '8px',
                                fontSize: '13px',
                                fontWeight: '500',
                                backgroundColor: '#fff',
                                cursor: 'pointer',
                                width: '120px',
                                height: '44px',
                                flexShrink: '0',
                                alignSelf: 'flex-start',
                                transition: 'all 0.2s',
                                boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                            }}
                            onFocus={(e) => {
                                e.target.style.borderColor = '#3b82f6';
                                e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                            }}
                            onBlur={(e) => {
                                e.target.style.borderColor = '#e5e7eb';
                                e.target.style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)';
                            }}
                        >
                            <option value="en">English</option>
                            <option value="per">Dari</option>
                            <option value="ps">Pashto</option>
                        </select>
                        <textarea
                            value={formData.summary[selectedLanguages.summary]}
                            onChange={(e) => handleChange('summary', e.target.value, selectedLanguages.summary)}
                            placeholder={`${selectedLanguages.summary === 'en' ? 'English' : selectedLanguages.summary === 'per' ? 'Dari' : 'Pashto'} Summary`}
                            required
                            rows="3"
                            style={{
                                flex: 1,
                                padding: '10px 14px',
                                border: '2px solid #e5e7eb',
                                borderRadius: '8px',
                                fontSize: '14px',
                                fontWeight: '400',
                                resize: 'vertical',
                                fontFamily: 'inherit',
                                transition: 'all 0.2s',
                                boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                            }}
                            onFocus={(e) => {
                                e.target.style.borderColor = '#3b82f6';
                                e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                            }}
                            onBlur={(e) => {
                                e.target.style.borderColor = '#e5e7eb';
                                e.target.style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)';
                            }}
                        />
                    </div>
                    <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                        Current: {selectedLanguages.summary === 'en' ? 'English' : selectedLanguages.summary === 'per' ? 'Dari' : 'Pashto'} - 
                        {formData.summary.en && ' EN: ✓'}{formData.summary.per && ' DR: ✓'}{formData.summary.ps && ' PS: ✓'}
                    </div>
                </div>

                {/* Content - Single Input with Language Selector */}
                <div style={{ marginBottom: '24px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                        <i className="fas fa-file-alt" style={{ color: '#0f68bb' }}></i>
                        <span>Content *</span>
                    </label>
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                        <select
                            value={selectedLanguages.content}
                            onChange={(e) => handleLanguageChange('content', e.target.value)}
                            style={{
                                padding: '10px 12px',
                                border: '2px solid #e5e7eb',
                                borderRadius: '8px',
                                fontSize: '13px',
                                fontWeight: '500',
                                backgroundColor: '#fff',
                                cursor: 'pointer',
                                width: '120px',
                                height: '44px',
                                flexShrink: '0',
                                alignSelf: 'flex-start',
                                transition: 'all 0.2s',
                                boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                            }}
                            onFocus={(e) => {
                                e.target.style.borderColor = '#3b82f6';
                                e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                            }}
                            onBlur={(e) => {
                                e.target.style.borderColor = '#e5e7eb';
                                e.target.style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)';
                            }}
                        >
                            <option value="en">English</option>
                            <option value="per">Dari</option>
                            <option value="ps">Pashto</option>
                        </select>
                        <textarea
                            value={formData.content[selectedLanguages.content]}
                            onChange={(e) => handleChange('content', e.target.value, selectedLanguages.content)}
                            placeholder={`${selectedLanguages.content === 'en' ? 'English' : selectedLanguages.content === 'per' ? 'Dari' : 'Pashto'} Content`}
                            required
                            rows="6"
                            style={{
                                flex: 1,
                                padding: '10px 14px',
                                border: '2px solid #e5e7eb',
                                borderRadius: '8px',
                                fontSize: '14px',
                                fontWeight: '400',
                                resize: 'vertical',
                                fontFamily: 'inherit',
                                transition: 'all 0.2s',
                                boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                            }}
                            onFocus={(e) => {
                                e.target.style.borderColor = '#3b82f6';
                                e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                            }}
                            onBlur={(e) => {
                                e.target.style.borderColor = '#e5e7eb';
                                e.target.style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)';
                            }}
                        />
                    </div>
                    <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                        Current: {selectedLanguages.content === 'en' ? 'English' : selectedLanguages.content === 'per' ? 'Dari' : 'Pashto'} - 
                        {formData.content.en && ' EN: ✓'}{formData.content.per && ' DR: ✓'}{formData.content.ps && ' PS: ✓'}
                    </div>
                </div>
            </div>

            <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', 
                gap: '24px',
                marginBottom: '24px'
            }}>
                {/* Category - Dropdown Selector */}
                <div style={{ marginBottom: '24px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                        <i className="fas fa-tag" style={{ color: '#0f68bb' }}></i>
                        <span>Category</span>
                    </label>
                    <select
                        value={formData.category.en}
                        onChange={(e) => {
                            const categoryValue = e.target.value;
                            const categoryTranslations = {
                                'General': { en: 'General', per: 'عمومی', ps: 'عمومي' },
                                'Press': { en: 'Press', per: 'اطلاعیه', ps: 'اطلاعیه' },
                                'Event': { en: 'Event', per: 'رویداد', ps: 'رویداد' },
                                'Announcement': { en: 'Announcement', per: 'اعلان', ps: 'اعلان' }
                            };
                            setFormData(prev => ({ 
                                ...prev, 
                                category: categoryTranslations[categoryValue] || categoryTranslations['General']
                            }));
                        }}
                        style={{
                            width: '100%',
                            padding: '10px 14px',
                            border: '2px solid #e5e7eb',
                            borderRadius: '8px',
                            fontSize: '14px',
                            fontWeight: '400',
                            backgroundColor: '#fff',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                        }}
                        onFocus={(e) => {
                            e.target.style.borderColor = '#3b82f6';
                            e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                        }}
                        onBlur={(e) => {
                            e.target.style.borderColor = '#e5e7eb';
                            e.target.style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)';
                        }}
                    >
                        <option value="General">General</option>
                        <option value="Press">Press Release</option>
                        <option value="Event">Event</option>
                        <option value="Announcement">Announcement</option>
                    </select>
                </div>

                {/* Tags */}
                <div style={{ marginBottom: '24px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                        <i className="fas fa-tags" style={{ color: '#0f68bb' }}></i>
                        <span>Tags (comma-separated)</span>
                    </label>
                    <input
                        type="text"
                        value={formData.tags}
                        onChange={(e) => handleChange('tags', e.target.value)}
                        placeholder="tag1, tag2, tag3"
                        style={{
                            width: '100%', 
                            padding: '10px 14px', 
                            border: '2px solid #e5e7eb', 
                            borderRadius: '8px', 
                            fontSize: '14px',
                            fontWeight: '400',
                            transition: 'all 0.2s',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                        }}
                        onFocus={(e) => {
                            e.target.style.borderColor = '#3b82f6';
                            e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                        }}
                        onBlur={(e) => {
                            e.target.style.borderColor = '#e5e7eb';
                            e.target.style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)';
                        }}
                    />
                </div>
            </div>

            <div style={{ marginBottom: '30px' }}>
                <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                    <i className="fas fa-image" style={{ color: '#0f68bb' }}></i>
                    <span>{t('admin.image')}</span>
                </label>
                {formData.existingImage && !formData.image && (
                    <div style={{ marginBottom: '15px' }}>
                        <img 
                            src={getImageUrlFromObject(formData.existingImage)} 
                            alt="Current News" 
                            style={{ maxWidth: '200px', maxHeight: '150px', objectFit: 'cover', borderRadius: '8px' }} 
                        />
                        <p style={{ marginTop: '8px', fontSize: '13px', color: '#666' }}>Current Image</p>
                    </div>
                )}
                <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleFileChange} 
                    style={{ width: '100%', padding: '8px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', transition: 'border-color 0.3s' }}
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
                    <span>{t('admin.cancel')}</span>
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
                            <span>{t('admin.saving')}</span>
                        </>
                    ) : (
                        <>
                            <i className="fas fa-save"></i>
                            <span>{isEdit ? t('admin.update') : t('admin.create')}</span>
                        </>
                    )}
                </button>
            </div>
        </form>
    );
};

export default NewsFormContent;

