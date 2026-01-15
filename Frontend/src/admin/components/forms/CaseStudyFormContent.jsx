/**
 * Case Study Form Content Component
 * Form content for create/edit case study (used in modal)
 */

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { showErrorToast } from '../../../utils/errorHandler';
import { getImageUrlFromObject } from '../../../utils/apiUtils';
import { sanitizeByType } from '../../../utils/inputSanitizer';
import { getAllPrograms as getPrograms, getFocusAreas, getProvinces } from '../../../services/programs.service';

const CaseStudyFormContent = ({ formData: initialFormData, isEdit, onSave, onCancel, loading: saving, onDraftChange, draftData }) => {
    // Normalize multilingual fields coming from API (strings or objects)
    const normalizeML = (val) => {
        if (!val) return { en: '', per: '', ps: '' };
        if (typeof val === 'string') return { en: val, per: '', ps: '' };
        if (typeof val === 'object') {
            return {
                en: val.en || val.per || val.ps || '',
                per: val.per || '',
                ps: val.ps || '',
            };
        }
        return { en: '', per: '', ps: '' };
    };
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
        description: { en: '', per: '', ps: '' },
        challenge: { en: '', per: '', ps: '' },
        solution: { en: '', per: '', ps: '' },
        results: { en: '', per: '', ps: '' },
        status: 'Published',
        featured: false,
        publishDate: '',
        program: '',
        focusArea: '',
        province: '',
        image: null,
        existingImage: null,
        documents: [],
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
                setPrograms((programsData && Array.isArray(programsData.data)) ? programsData.data : (Array.isArray(programsData) ? programsData : []));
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
            setFormData({
                title: normalizeML(initialFormData.title),
                description: normalizeML(initialFormData.description || initialFormData.content),
                challenge: normalizeML(initialFormData.challenge),
                solution: normalizeML(initialFormData.solution),
                results: normalizeML(initialFormData.results),
                status: initialFormData.status || 'Published',
                featured: !!initialFormData.featured,
                publishDate: initialFormData.date || initialFormData.publishDate || '',
                program: initialFormData.program?._id || initialFormData.program || '',
                focusArea: initialFormData.focusArea?._id || initialFormData.focusArea || '',
                province: initialFormData.province?._id || initialFormData.province || '',
                image: null,
                existingImage: initialFormData.image || (Array.isArray(initialFormData.images) && initialFormData.images.length ? initialFormData.images[0] : null),
                documents: Array.isArray(initialFormData.documents) ? initialFormData.documents : [],
            });
            initializedFromDraftRef.current = true;
        } else if (!initializedFromDraftRef.current && draftData && Object.keys(draftData).length) {
            setFormData(prev => ({
                title: draftData.title || prev.title,
                description: draftData.description || prev.description,
                challenge: draftData.challenge || prev.challenge,
                solution: draftData.solution || prev.solution,
                results: draftData.results || prev.results,
                status: draftData.status || prev.status,
                featured: typeof draftData.featured === 'boolean' ? draftData.featured : prev.featured,
                publishDate: draftData.publishDate || prev.publishDate,
                program: draftData.program || prev.program,
                focusArea: draftData.focusArea || prev.focusArea,
                province: draftData.province || prev.province,
                image: null,
                existingImage: draftData.existingImage || null,
                documents: prev.documents,
            }));
            initializedFromDraftRef.current = true;
        } else if (!initializedFromDraftRef.current) {
            setFormData({
                title: { en: '', per: '', ps: '' },
                description: { en: '', per: '', ps: '' },
                challenge: { en: '', per: '', ps: '' },
                solution: { en: '', per: '', ps: '' },
                results: { en: '', per: '', ps: '' },
                status: 'Published',
                featured: false,
                publishDate: '',
                program: '',
                focusArea: '',
                province: '',
                image: null,
                existingImage: null,
                documents: [],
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
        let fieldType = 'text';
        if (['description', 'challenge', 'solution', 'results'].includes(field)) {
            fieldType = 'textarea';
        }
        
        const sanitizedValue = sanitizeByType(String(value), fieldType);

        if (lang) {
            setFormData(prev => ({ ...prev, [field]: { ...prev[field], [lang]: sanitizedValue } }));
        } else {
            setFormData(prev => ({ ...prev, [field]: sanitizedValue }));
        }
    };

    const handleFileChange = (e) => {
        setFormData(prev => ({ ...prev, image: e.target.files[0] }));
    };

    const handleDocsChange = (e) => {
        const files = Array.from(e.target.files || []);
        setFormData(prev => ({ ...prev, documents: files }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.title.en || !formData.description.en) {
            showErrorToast(t('admin.fillRequiredFields', 'Please fill in all required fields'));
            return;
        }

        const data = {
            title: formData.title,
            description: formData.description,
            challenge: formData.challenge,
            solution: formData.solution,
            results: formData.results,
            status: formData.status,
            featured: !!formData.featured,
            date: formData.publishDate || undefined,
            program: formData.program || undefined,
            focusArea: formData.focusArea || undefined,
            province: formData.province || undefined,
        };

        try {
            // If your saveItem supports multiple files (image + documents), pass an object
            const filesPayload = { image: formData.image, documents: formData.documents };
            await onSave(data, filesPayload);
        } catch (error) {
            showErrorToast(error.message || t('admin.failedToSaveCaseStudy', 'Failed to save case study'));
            throw error;
        }
    };

    return (
        <form onSubmit={handleSubmit} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
            {/* Language selector - applies to all multilingual fields */}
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

            {/* Title */}
            <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                    <i className="fas fa-heading" style={{ color: '#0f68bb' }}></i>
                    <span>{t('admin.title', 'Title')} *</span>
                </label>
                <input
                    type="text"
                    value={formData.title?.[activeLang] || ''}
                    onChange={(e) => handleChange('title', e.target.value, activeLang)}
                    placeholder={`${activeLang === 'en' ? 'English' : activeLang === 'per' ? 'Dari' : 'Pashto'} ${t('admin.title', 'Title')}`}
                    required
                    style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', marginBottom: '10px', fontSize: '14px', transition: 'border-color 0.3s' }}
                    onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
                <div style={{ fontSize: '12px', color: '#666' }}>
                    {formData.title.en && ' EN: ✓'}{formData.title.per && ' DR: ✓'}{formData.title.ps && ' PS: ✓'}
                </div>
            </div>

            {/* Description */}
            <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                    <i className="fas fa-file-alt" style={{ color: '#0f68bb' }}></i>
                    <span>{t('admin.description', 'Description')} *</span>
                </label>
                <textarea
                    value={formData.description?.[activeLang] || ''}
                    onChange={(e) => handleChange('description', e.target.value, activeLang)}
                    placeholder={`${activeLang === 'en' ? 'English' : activeLang === 'per' ? 'Dari' : 'Pashto'} ${t('admin.description', 'Description')}`}
                    required
                    rows="6"
                    style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', marginBottom: '10px', fontSize: '14px', resize: 'vertical', fontFamily: 'inherit', transition: 'border-color 0.3s' }}
                    onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
                <div style={{ fontSize: '12px', color: '#666' }}>
                    {formData.description.en && ' EN: ✓'}{formData.description.per && ' DR: ✓'}{formData.description.ps && ' PS: ✓'}
                </div>
            </div>

            {/* Challenge / Solution / Results - Multilingual (English prioritized) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                <div>
                    <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                        <i className="fas fa-exclamation-triangle" style={{ color: '#0f68bb' }}></i>
                        <span>{t('admin.challenge', 'Challenge')}</span>
                    </label>
                    <textarea
                        value={formData.challenge?.[activeLang] || ''}
                        onChange={(e) => handleChange('challenge', e.target.value, activeLang)}
                        placeholder={`${activeLang === 'en' ? 'English' : activeLang === 'per' ? 'Dari' : 'Pashto'} ${t('admin.challenge', 'Challenge')}`}
                        rows="4"
                        style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', resize: 'vertical', fontFamily: 'inherit' }}
                    />
                    <div style={{ fontSize: '12px', color: '#666', marginTop: '6px' }}>
                        {formData.challenge.en && ' EN: ✓'}{formData.challenge.per && ' DR: ✓'}{formData.challenge.ps && ' PS: ✓'}
                    </div>
                </div>
                <div>
                    <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                        <i className="fas fa-lightbulb" style={{ color: '#0f68bb' }}></i>
                        <span>{t('admin.solution', 'Solution')}</span>
                    </label>
                    <textarea
                        value={formData.solution?.[activeLang] || ''}
                        onChange={(e) => handleChange('solution', e.target.value, activeLang)}
                        placeholder={`${activeLang === 'en' ? 'English' : activeLang === 'per' ? 'Dari' : 'Pashto'} ${t('admin.solution', 'Solution')}`}
                        rows="4"
                        style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', resize: 'vertical', fontFamily: 'inherit' }}
                    />
                    <div style={{ fontSize: '12px', color: '#666', marginTop: '6px' }}>
                        {formData.solution.en && ' EN: ✓'}{formData.solution.per && ' DR: ✓'}{formData.solution.ps && ' PS: ✓'}
                    </div>
                </div>
                <div>
                    <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                        <i className="fas fa-chart-line" style={{ color: '#0f68bb' }}></i>
                        <span>{t('admin.results', 'Results')}</span>
                    </label>
                    <textarea
                        value={formData.results?.[activeLang] || ''}
                        onChange={(e) => handleChange('results', e.target.value, activeLang)}
                        placeholder={`${activeLang === 'en' ? 'English' : activeLang === 'per' ? 'Dari' : 'Pashto'} ${t('admin.results', 'Results')}`}
                        rows="4"
                        style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', resize: 'vertical', fontFamily: 'inherit' }}
                    />
                    <div style={{ fontSize: '12px', color: '#666', marginTop: '6px' }}>
                        {formData.results.en && ' EN: ✓'}{formData.results.per && ' DR: ✓'}{formData.results.ps && ' PS: ✓'}
                    </div>
                </div>
            </div>

            {/* Status / Featured / Publish Date */}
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
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginTop: '12px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input type="checkbox" checked={!!formData.featured} onChange={(e) => handleChange('featured', e.target.checked)} />
                        <span>{t('admin.featured', 'Featured')}</span>
                    </label>
                    <div>
                        <label style={{ display: 'block', marginBottom: '6px', fontWeight: 600 }}>{t('admin.publishDate', 'Publish Date')}</label>
                        <input type="date" value={formData.publishDate} onChange={(e) => handleChange('publishDate', e.target.value)} style={{ width: '100%', padding: '10px', border: '2px solid #e5e7eb', borderRadius: '8px' }} />
                    </div>
                </div>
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
                            alt="Current Case Study"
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

            {/* Documents Upload */}
            <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                    <i className="fas fa-file-pdf" style={{ color: '#0f68bb' }}></i>
                    <span>{t('admin.documents', 'Documents')}</span>
                </label>
                <input
                    type="file"
                    multiple
                    accept="application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleDocsChange}
                    style={{ width: '100%', padding: '8px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', transition: 'border-color 0.3s' }}
                    onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
                {formData.documents && formData.documents.length > 0 && (
                    <ul style={{ marginTop: '8px', paddingLeft: '18px', color: '#0f68bb', fontSize: '13px' }}>
                        {formData.documents.map((f, idx) => (
                            <li key={idx}>{f.name}</li>
                        ))}
                    </ul>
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

export default CaseStudyFormContent;

