/**
 * Program Form Content Component
 * Form content for create/edit program (used in modal)
 */

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { showErrorToast } from '../../../utils/errorHandler';
import { getImageUrlFromObject } from '../../../utils/apiUtils';
import { getFocusAreas, getProvinces } from '../../../services/programs.service';
import { sanitizeByType } from '../../../utils/inputSanitizer';

const ProgramFormContent = ({ formData: initialFormData, isEdit, onSave, onCancel, loading: saving }) => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    const LANGS = [
        { key: 'en', label: 'English' },
        { key: 'per', label: 'Dari' },
        { key: 'ps', label: 'Pashto' },
    ];
    const initialLang = i18n.language === 'dr' ? 'per' : (i18n.language === 'ps' ? 'ps' : 'en');
    const [activeLang, setActiveLang] = useState(initialLang);
    const [formData, setFormData] = useState({
        name: { en: '', per: '', ps: '' },
        description: { en: '', per: '', ps: '' },
        startDate: '',
        status: 'draft',
        focusAreas: [],
        provinces: [],
        image: null,
        existingImage: null,
    });
    const [focusAreas, setFocusAreas] = useState([]);
    const [provinces, setProvinces] = useState([]);
    const [loadingOptions, setLoadingOptions] = useState(true);

    // Load focus areas and provinces
    useEffect(() => {
        const loadOptions = async () => {
            try {
                const [focusAreasData, provincesData] = await Promise.all([
                    getFocusAreas(),
                    getProvinces(),
                ]);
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

    useEffect(() => {
        const mapStatus = (s) => {
            const raw = String(s || '').toLowerCase();
            if (!raw) return 'draft';
            if (raw === 'active') return 'active';
            if (raw === 'published') return 'published';
            if (raw === 'planning') return 'planning';
            if (raw === 'draft' || raw === 'inactive') return 'draft';
            if (raw === 'suspended') return 'suspended';
            if (raw === 'archived') return 'archived';
            return raw;
        };

        if (initialFormData) {
            setFormData({
                name: initialFormData.name || { en: '', per: '', ps: '' },
                description: initialFormData.description || { en: '', per: '', ps: '' },
                startDate: initialFormData.startDate ? initialFormData.startDate.split('T')[0] : '',
                status: mapStatus(initialFormData.status),
                focusAreas: initialFormData.focusAreas?.map(fa => typeof fa === 'object' ? fa._id : fa) || [],
                provinces: initialFormData.provinces?.map(p => typeof p === 'object' ? p._id : p) || [],
                image: null,
                existingImage: initialFormData.heroImage || initialFormData.image,
            });
        } else {
            setFormData({
                name: { en: '', per: '', ps: '' },
                description: { en: '', per: '', ps: '' },
                startDate: '',
                status: 'draft',
                focusAreas: [],
                provinces: [],
                image: null,
                existingImage: null,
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

    const handleMultiSelectChange = (field, value, checked) => {
        setFormData(prev => {
            const currentArray = prev[field] || [];
            if (checked) {
                return { ...prev, [field]: [...currentArray, value] };
            } else {
                return { ...prev, [field]: currentArray.filter(item => item !== value) };
            }
        });
    };

    const handleFileChange = (e) => {
        setFormData(prev => ({ ...prev, image: e.target.files[0] }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.name.en || !formData.description.en || !formData.startDate) {
            showErrorToast(t('admin.fillRequiredFields', 'Please fill in all required fields'));
            return;
        }

        const normalizedStatus = (function(s) {
            const raw = String(s || '').toLowerCase();
            if (!raw) return 'draft';
            if (raw === 'active') return 'active';
            if (raw === 'published') return 'published';
            if (raw === 'planning') return 'planning';
            if (raw === 'draft' || raw === 'inactive') return 'draft';
            if (raw === 'suspended') return 'suspended';
            if (raw === 'archived') return 'archived';
            return raw;
        })(formData.status);

        const data = {
            name: formData.name,
            description: formData.description,
            startDate: formData.startDate,
            status: normalizedStatus,
            focusAreas: formData.focusAreas,
            provinces: formData.provinces,
        };

        try {
            if (import.meta.env.DEV && typeof console !== 'undefined') {
                console.debug('[ProgramFormContent] submitting program data:', data);
            }
            await onSave(data, formData.image);
        } catch (error) {
            showErrorToast(error.message || t('admin.failedToSaveProgram', 'Failed to save program'));
            throw error;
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

            {/* Name - Multilingual (single-field per selected language) */}
            <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                    <i className="fas fa-heading" style={{ color: '#0f68bb' }}></i>
                    <span>{t('admin.name', 'Name')} *</span>
                </label>
                <input
                    type="text"
                    value={formData.name?.[activeLang] || ''}
                    onChange={(e) => handleChange('name', e.target.value, activeLang)}
                    placeholder={activeLang === 'en' ? t('admin.englishName', 'English Name') : activeLang === 'per' ? t('admin.dariName', 'Dari Name') : t('admin.pashtoName', 'Pashto Name')}
                    required={activeLang === 'en'}
                    style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', transition: 'border-color 0.3s' }}
                    onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
            </div>

            {/* Description - Multilingual (single-field per selected language) */}
            <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                    <i className="fas fa-align-left" style={{ color: '#0f68bb' }}></i>
                    <span>{t('admin.description', 'Description')} *</span>
                </label>
                <textarea
                    value={formData.description?.[activeLang] || ''}
                    onChange={(e) => handleChange('description', e.target.value, activeLang)}
                    placeholder={activeLang === 'en' ? t('admin.englishDescription', 'English Description') : activeLang === 'per' ? t('admin.dariDescription', 'Dari Description') : t('admin.pashtoDescription', 'Pashto Description')}
                    required={activeLang === 'en'}
                    rows="4"
                    style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', resize: 'vertical', fontFamily: 'inherit', transition: 'border-color 0.3s' }}
                    onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
            </div>

            {/* Start Date */}
            <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                    <i className="fas fa-calendar-alt" style={{ color: '#0f68bb' }}></i>
                    <span>{t('admin.startDate', 'Start Date')} *</span>
                </label>
                <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => handleChange('startDate', e.target.value)}
                    required
                    style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', transition: 'border-color 0.3s' }}
                    onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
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
                    <option value="published">{t('admin.published', 'Published')}</option>
                    <option value="active">{t('admin.active', 'Active')}</option>
                    <option value="planning">{t('admin.planning', 'Planning')}</option>
                    <option value="draft">{t('admin.draft', 'Draft')}</option>
                    <option value="suspended">{t('admin.suspended', 'Suspended')}</option>
                    <option value="archived">{t('admin.archived', 'Archived')}</option>
                </select>
            </div>

            {/* Focus Areas */}
            <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                    <i className="fas fa-bullseye" style={{ color: '#0f68bb' }}></i>
                    <span>{t('admin.focusAreas', 'Focus Areas')}</span>
                </label>
                {loadingOptions ? (
                    <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
                        <i className="fas fa-spinner fa-spin" style={{ marginRight: '8px' }}></i>
                        {t('admin.loading', 'Loading...')}
                    </div>
                ) : (
                    <div style={{ maxHeight: '200px', overflowY: 'auto', border: '2px solid #e5e7eb', borderRadius: '8px', padding: '12px', backgroundColor: '#fff' }}>
                        {focusAreas.length > 0 ? (
                            focusAreas.map((focusArea) => {
                                const isSelected = formData.focusAreas.includes(focusArea._id);
                                return (
                                    <label
                                        key={focusArea._id}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            padding: '8px',
                                            marginBottom: '8px',
                                            cursor: 'pointer',
                                            borderRadius: '4px',
                                            backgroundColor: isSelected ? '#f0f7ff' : 'transparent',
                                            transition: 'background-color 0.2s',
                                            flexDirection: isRTL ? 'row-reverse' : 'row'
                                        }}
                                        onMouseEnter={(e) => {
                                            if (!isSelected) e.currentTarget.style.backgroundColor = '#f8f9fa';
                                        }}
                                        onMouseLeave={(e) => {
                                            if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent';
                                        }}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={isSelected}
                                            onChange={(e) => handleMultiSelectChange('focusAreas', focusArea._id, e.target.checked)}
                                            style={{ marginRight: isRTL ? '0' : '8px', marginLeft: isRTL ? '8px' : '0', cursor: 'pointer' }}
                                        />
                                        <span style={{ flex: 1 }}>{focusArea.name?.[i18n.language] || focusArea.name?.en || focusArea.name || 'N/A'}</span>
                                    </label>
                                );
                            })
                        ) : (
                            <p style={{ color: '#666', fontSize: '14px', textAlign: 'center', padding: '10px' }}>
                                {t('admin.noFocusAreas', 'No focus areas available')}
                            </p>
                        )}
                    </div>
                )}
            </div>

            {/* Provinces */}
            <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                    <i className="fas fa-map-marker-alt" style={{ color: '#0f68bb' }}></i>
                    <span>{t('admin.provinces', 'Provinces')}</span>
                </label>
                {loadingOptions ? (
                    <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
                        <i className="fas fa-spinner fa-spin" style={{ marginRight: '8px' }}></i>
                        {t('admin.loading', 'Loading...')}
                    </div>
                ) : (
                    <div style={{ maxHeight: '200px', overflowY: 'auto', border: '2px solid #e5e7eb', borderRadius: '8px', padding: '12px', backgroundColor: '#fff' }}>
                        {provinces.length > 0 ? (
                            provinces.map((province) => {
                                const isSelected = formData.provinces.includes(province._id);
                                return (
                                    <label
                                        key={province._id}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            padding: '8px',
                                            marginBottom: '8px',
                                            cursor: 'pointer',
                                            borderRadius: '4px',
                                            backgroundColor: isSelected ? '#f0f7ff' : 'transparent',
                                            transition: 'background-color 0.2s',
                                            flexDirection: isRTL ? 'row-reverse' : 'row'
                                        }}
                                        onMouseEnter={(e) => {
                                            if (!isSelected) e.currentTarget.style.backgroundColor = '#f8f9fa';
                                        }}
                                        onMouseLeave={(e) => {
                                            if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent';
                                        }}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={isSelected}
                                            onChange={(e) => handleMultiSelectChange('provinces', province._id, e.target.checked)}
                                            style={{ marginRight: isRTL ? '0' : '8px', marginLeft: isRTL ? '8px' : '0', cursor: 'pointer' }}
                                        />
                                        <span style={{ flex: 1 }}>{province.name?.[i18n.language] || province.name?.en || province.name || 'N/A'}</span>
                                    </label>
                                );
                            })
                        ) : (
                            <p style={{ color: '#666', fontSize: '14px', textAlign: 'center', padding: '10px' }}>
                                {t('admin.noProvinces', 'No provinces available')}
                            </p>
                        )}
                    </div>
                )}
            </div>

            {/* Image Upload */}
            <div style={{ marginBottom: '30px' }}>
                <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                    <i className="fas fa-image" style={{ color: '#0f68bb' }}></i>
                    <span>{t('admin.heroImage', 'Hero Image')}</span>
                </label>
                {formData.existingImage && !formData.image && (
                    <div style={{ marginBottom: '15px' }}>
                        <img
                            src={getImageUrlFromObject(formData.existingImage)}
                            alt="Current Program"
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

export default ProgramFormContent;

