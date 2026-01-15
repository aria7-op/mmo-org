/**
 * Success Story Form Content Component
 * Form content for create/edit success story (used in modal)
 */

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { showErrorToast } from '../../../utils/errorHandler';
import { getImageUrlFromObject } from '../../../utils/apiUtils';
import { getAllPrograms as getPrograms, getFocusAreas, getProvinces } from '../../../services/programs.service';

const SuccessStoryFormContent = ({ formData: initialFormData, isEdit, onSave, onCancel, loading: saving, onDraftChange, draftData }) => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    const initialLang = i18n.language === 'dr' ? 'per' : (i18n.language === 'ps' ? 'ps' : 'en');
    const [activeLang, setActiveLang] = useState(initialLang);
    const LANGS = [
        { key: 'en', label: 'English' },
        { key: 'per', label: 'Dari' },
        { key: 'ps', label: 'Pashto' },
    ];
    const [formData, setFormData] = useState({
        title: { en: '', per: '', ps: '' },
        story: { en: '', per: '', ps: '' },
        status: 'Published',
        program: '',
        focusArea: '',
        province: '',
        image: null,
        existingImage: null,
    });
    const [programs, setPrograms] = useState([]);
    const [focusAreas, setFocusAreas] = useState([]);
    const [provinces, setProvinces] = useState([]);
    const [loadingOptions, setLoadingOptions] = useState(true);

    // Load programs, focus areas, and provinces
    useEffect(() => {
        const loadOptions = async () => {
            try {
                const [programsData, focusAreasData, provincesData] = await Promise.all([
                    getPrograms(),
                    getFocusAreas(),
                    getProvinces(),
                ]);
                // getPrograms() may return { data, pagination } or an array
                const programsArray = Array.isArray(programsData) ? programsData : (programsData?.data || []);
                setPrograms(programsArray);
                setFocusAreas(focusAreasData || []);
                setProvinces(provincesData || []);
            } catch (error) {
                console.error('Failed to load options:', error);
                showErrorToast(t('admin.failedToLoadOptions', 'Failed to load options'));
            } finally {
                setLoadingOptions(false);
            }
        };
        loadOptions();
    }, [t]);

    const initializedFromDraftRef = React.useRef(false);
    useEffect(() => {
        if (initialFormData) {
            const storyContent = initialFormData.story || initialFormData.content || { en: '', per: '', ps: '' };
            setFormData({
                title: initialFormData.title || { en: '', per: '', ps: '' },
                story: storyContent,
                status: initialFormData.status || 'Published',
                program: initialFormData.program?._id || initialFormData.program || '',
                focusArea: initialFormData.focusArea?._id || initialFormData.focusArea || '',
                province: initialFormData.province?._id || initialFormData.province || '',
                image: null,
                existingImage: initialFormData.image,
            });
            initializedFromDraftRef.current = true;
        } else if (!initializedFromDraftRef.current && draftData && Object.keys(draftData).length) {
            // Initialize from draft only once
            setFormData(prev => ({
                title: draftData.title || prev.title,
                story: draftData.story || prev.story,
                status: draftData.status || prev.status,
                program: draftData.program || prev.program,
                focusArea: draftData.focusArea || prev.focusArea,
                province: draftData.province || prev.province,
                image: null,
                existingImage: draftData.existingImage || null,
            }));
            initializedFromDraftRef.current = true;
        } else if (!initializedFromDraftRef.current) {
            setFormData({
                title: { en: '', per: '', ps: '' },
                story: { en: '', per: '', ps: '' },
                status: 'Published',
                program: '',
                focusArea: '',
                province: '',
                image: null,
                existingImage: null,
            });
            initializedFromDraftRef.current = true;
        }
    }, [initialFormData, draftData]);

    // Auto save draft on every change (avoid loops)
    useEffect(() => {
        if (!onDraftChange) return;
        try {
            const current = JSON.stringify(formData || {});
            const currentDraft = JSON.stringify(draftData || {});
            if (current !== currentDraft) onDraftChange(formData);
        } catch {
            onDraftChange(formData);
        }
    }, [formData]);

    const handleChange = (field, value, lang = null) => {
        if (lang) {
            setFormData(prev => ({ ...prev, [field]: { ...prev[field], [lang]: value } }));
        } else {
            setFormData(prev => ({ ...prev, [field]: value }));
        }
    };

    const handleFileChange = (e) => {
        setFormData(prev => ({ ...prev, image: e.target.files[0] }));
    };

    const handleLanguageChange = (field, lang) => {
        setSelectedLanguages(prev => ({ ...prev, [field]: lang }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.title.en || !formData.story.en) {
            showErrorToast(t('admin.fillRequiredFields', 'Please fill in all required fields'));
            return;
        }

        const data = {
            title: formData.title,
            story: formData.story, // API expects 'story' field, not 'content'
            status: formData.status,
            program: formData.program || undefined,
            focusArea: formData.focusArea || undefined,
            province: formData.province || undefined,
        };

        try {
            await onSave(data, formData.image);
        } catch (error) {
            showErrorToast(error.message || t('admin.failedToSaveSuccessStory', 'Failed to save success story'));
            throw error;
        }
    };

    return (
        <form onSubmit={handleSubmit} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
            {/* Language selector (applies to all multilingual fields) */}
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
                    <span>{t('admin.title', 'Title')} *</span>
                </label>
                <div style={{ marginBottom: '10px' }}>
                    <input
                        type="text"
                        value={formData.title?.[activeLang] || ''}
                        onChange={(e) => handleChange('title', e.target.value, activeLang)}
                        placeholder={`${activeLang === 'en' ? 'English' : activeLang === 'per' ? 'Dari' : 'Pashto'} ${t('admin.title', 'Title')}`}
                        required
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
                <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                    Current: {activeLang === 'en' ? 'English' : activeLang === 'per' ? 'Dari' : 'Pashto'} - 
                    {formData.title.en && ' EN: ✓'}{formData.title.per && ' DR: ✓'}{formData.title.ps && ' PS: ✓'}
                </div>
            </div>

            {/* Story - Single Input with Language Selector */}
            <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                    <i className="fas fa-file-alt" style={{ color: '#0f68bb' }}></i>
                    <span>{t('admin.story', 'Story')} *</span>
                </label>
                <div style={{ marginBottom: '10px' }}>
                    <textarea
                        value={formData.story?.[activeLang] || ''}
                        onChange={(e) => handleChange('story', e.target.value, activeLang)}
                        placeholder={`${activeLang === 'en' ? 'English' : activeLang === 'per' ? 'Dari' : 'Pashto'} ${t('admin.story', 'Story')}`}
                        required
                        rows="6"
                        style={{ 
                            width: '100%',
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
                    Current: {activeLang === 'en' ? 'English' : activeLang === 'per' ? 'Dari' : 'Pashto'} - 
                    {formData.story.en && ' EN: ✓'}{formData.story.per && ' DR: ✓'}{formData.story.ps && ' PS: ✓'}
                </div>
            </div>

            {/* Status */}
            <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                    <i className="fas fa-info-circle" style={{ color: '#0f68bb' }}></i>
                    <span>{t('admin.status', 'Status')} *</span>
                </label>
                <select
                    value={formData.status}
                    onChange={(e) => handleChange('status', e.target.value)}
                    required
                    style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', backgroundColor: '#fff', transition: 'border-color 0.3s' }}
                    onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                >
                    <option value="Published">{t('admin.published', 'Published')}</option>
                    <option value="Draft">{t('admin.draft', 'Draft')}</option>
                    <option value="Archived">{t('admin.archived', 'Archived')}</option>
                </select>
            </div>

            {/* Program */}
            <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                    <i className="fas fa-project-diagram" style={{ color: '#0f68bb' }}></i>
                    <span>{t('admin.program', 'Program')}</span>
                </label>
                {loadingOptions ? (
                    <div style={{ padding: '12px', textAlign: 'center', color: '#666' }}>
                        <i className="fas fa-spinner fa-spin" style={{ marginRight: '8px' }}></i>
                        {t('admin.loading', 'Loading...')}
                    </div>
                ) : (
                    <select
                        value={formData.program}
                        onChange={(e) => handleChange('program', e.target.value)}
                        style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', backgroundColor: '#fff', transition: 'border-color 0.3s' }}
                        onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                        onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                    >
                        <option value="">{t('admin.selectProgram', 'Select Program (Optional)')}</option>
                        {programs.map((program) => (
                            <option key={program._id} value={program._id}>
                                {program.name?.[i18n.language] || program.name?.en || program.name || 'N/A'}
                            </option>
                        ))}
                    </select>
                )}
            </div>

            {/* Focus Area */}
            <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                    <i className="fas fa-bullseye" style={{ color: '#0f68bb' }}></i>
                    <span>{t('admin.focusArea', 'Focus Area')}</span>
                </label>
                {loadingOptions ? (
                    <div style={{ padding: '12px', textAlign: 'center', color: '#666' }}>
                        <i className="fas fa-spinner fa-spin" style={{ marginRight: '8px' }}></i>
                        {t('admin.loading', 'Loading...')}
                    </div>
                ) : (
                    <select
                        value={formData.focusArea}
                        onChange={(e) => handleChange('focusArea', e.target.value)}
                        style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', backgroundColor: '#fff', transition: 'border-color 0.3s' }}
                        onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                        onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                    >
                        <option value="">{t('admin.selectFocusArea', 'Select Focus Area (Optional)')}</option>
                        {focusAreas.map((focusArea) => (
                            <option key={focusArea._id} value={focusArea._id}>
                                {focusArea.name?.[i18n.language] || focusArea.name?.en || focusArea.name || 'N/A'}
                            </option>
                        ))}
                    </select>
                )}
            </div>

            {/* Province */}
            <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                    <i className="fas fa-map-marker-alt" style={{ color: '#0f68bb' }}></i>
                    <span>{t('admin.province', 'Province')}</span>
                </label>
                {loadingOptions ? (
                    <div style={{ padding: '12px', textAlign: 'center', color: '#666' }}>
                        <i className="fas fa-spinner fa-spin" style={{ marginRight: '8px' }}></i>
                        {t('admin.loading', 'Loading...')}
                    </div>
                ) : (
                    <select
                        value={formData.province}
                        onChange={(e) => handleChange('province', e.target.value)}
                        style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', backgroundColor: '#fff', transition: 'border-color 0.3s' }}
                        onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                        onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                    >
                        <option value="">{t('admin.selectProvince', 'Select Province (Optional)')}</option>
                        {provinces.map((province) => (
                            <option key={province._id} value={province._id}>
                                {province.name?.[i18n.language] || province.name?.en || province.name || 'N/A'}
                            </option>
                        ))}
                    </select>
                )}
            </div>

            {/* Image Upload */}
            <div style={{ marginBottom: '30px' }}>
                <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                    <i className="fas fa-image" style={{ color: '#0f68bb' }}></i>
                    <span>{t('admin.image', 'Image')}</span>
                </label>
                {formData.existingImage && !formData.image && (
                    <div style={{ marginBottom: '15px' }}>
                        <img
                            src={getImageUrlFromObject(formData.existingImage)}
                            alt="Current Success Story"
                            style={{ maxWidth: '200px', maxHeight: '150px', objectFit: 'cover', borderRadius: '8px' }}
                            onError={(e) => e.target.style.display = 'none'}
                        />
                        <p style={{ marginTop: '8px', fontSize: '13px', color: '#666' }}>{t('admin.currentImage', 'Current Image')}</p>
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
                        <span>{t('admin.selected', 'Selected')}: {formData.image.name}</span>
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
                    <span>{t('admin.cancel', 'Cancel')}</span>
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
                            <span>{t('admin.saving', 'Saving...')}</span>
                        </>
                    ) : (
                        <>
                            <i className="fas fa-save"></i>
                            <span>{isEdit ? t('admin.update', 'Update') : t('admin.create', 'Create')}</span>
                        </>
                    )}
                </button>
            </div>
        </form>
    );
};

export default SuccessStoryFormContent;

