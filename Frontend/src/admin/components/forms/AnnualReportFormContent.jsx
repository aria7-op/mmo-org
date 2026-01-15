/**
 * Annual Report Form Content Component
 * Form content for create/edit annual report (used in modal)
 */

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { showErrorToast } from '../../../utils/errorHandler';
import { getImageUrlFromObject } from '../../../utils/apiUtils';
import { sanitizeByType } from '../../../utils/inputSanitizer';

const AnnualReportFormContent = ({ formData: initialFormData, isEdit, onSave, onCancel, loading: saving, onDraftChange, draftData }) => {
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
        year: new Date().getFullYear(),
        title: { en: '', per: '', ps: '' },
        description: { en: '', per: '', ps: '' },
        pdfFile: null,
        existingPdfFile: null,
        // coverImage: null,
        // existingCoverImage: null,
    });

    const initializedFromDraftRef = React.useRef(false);
    useEffect(() => {
        if (initialFormData) {
            setFormData({
                year: initialFormData.year || new Date().getFullYear(),
                title: initialFormData.title || { en: '', per: '', ps: '' },
                description: initialFormData.description || { en: '', per: '', ps: '' },
                pdfFile: null,
                existingPdfFile: initialFormData.file,
                // coverImage: null,
                // existingCoverImage: initialFormData.coverImage,
            });
            initializedFromDraftRef.current = true;
        } else if (!initializedFromDraftRef.current && draftData && Object.keys(draftData).length) {
            setFormData(prev => ({
                year: draftData.year || prev.year,
                title: draftData.title || prev.title,
                description: draftData.description || prev.description,
                pdfFile: null,
                existingPdfFile: draftData.existingPdfFile || prev.existingPdfFile,
            }));
            initializedFromDraftRef.current = true;
        } else if (!initializedFromDraftRef.current) {
            setFormData({
                year: new Date().getFullYear(),
                title: { en: '', per: '', ps: '' },
                description: { en: '', per: '', ps: '' },
                pdfFile: null,
                existingPdfFile: null,
                // coverImage: null,
                // existingCoverImage: null,
            });
            initializedFromDraftRef.current = true;
        }
    }, [initialFormData, draftData]);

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
        if (field === 'description') {
            fieldType = 'textarea';
        } else if (field === 'year') {
            fieldType = 'number';
        }
        
        const sanitizedValue = sanitizeByType(String(value), fieldType);

        if (lang) {
            setFormData(prev => ({ ...prev, [field]: { ...prev[field], [lang]: sanitizedValue } }));
        } else {
            setFormData(prev => ({ ...prev, [field]: sanitizedValue }));
        }
    };

    const handlePdfFileChange = (e) => {
        setFormData(prev => ({ ...prev, pdfFile: e.target.files[0] }));
    };

    // Cover image temporarily disabled
    // const handleCoverImageChange = (e) => {
    //     setFormData(prev => ({ ...prev, coverImage: e.target.files[0] }));
    // };


    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.year || !formData.title.en || !formData.description.en) {
            showErrorToast(t('admin.fillRequiredFields', 'Please fill in all required fields'));
            return;
        }

        if (!isEdit && !formData.pdfFile && !formData.existingPdfFile) {
            showErrorToast(t('admin.pdfFileRequired', 'PDF file is required for new reports'));
            return;
        }

        const data = {
            year: parseInt(formData.year),
            title: formData.title,
            description: formData.description,
        };

        try {
            // Pass multiple files as an object for flexibility
            await onSave(data, { pdfFile: formData.pdfFile, coverImageFile: formData.coverImage });
        } catch (error) {
            showErrorToast(error.message || t('admin.failedToSaveAnnualReport', 'Failed to save annual report'));
            throw error;
        }
    };

    return (
        <form onSubmit={handleSubmit} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
            {/* Language selector - applies to multilingual fields */}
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

            {/* Year */}
            <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                    <i className="fas fa-calendar" style={{ color: '#0f68bb' }}></i>
                    <span>{t('admin.year', 'Year')} *</span>
                </label>
                <input
                    type="number"
                    value={formData.year}
                    onChange={(e) => handleChange('year', parseInt(e.target.value) || new Date().getFullYear())}
                    min="2000"
                    max={new Date().getFullYear() + 1}
                    required
                    style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', transition: 'border-color 0.3s' }}
                    onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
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
                    <i className="fas fa-align-left" style={{ color: '#0f68bb' }}></i>
                    <span>{t('admin.description', 'Description')} *</span>
                </label>
                <textarea
                    value={formData.description?.[activeLang] || ''}
                    onChange={(e) => handleChange('description', e.target.value, activeLang)}
                    placeholder={`${activeLang === 'en' ? 'English' : activeLang === 'per' ? 'Dari' : 'Pashto'} ${t('admin.description', 'Description')}`}
                    required
                    rows="4"
                    style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', marginBottom: '10px', fontSize: '14px', resize: 'vertical', fontFamily: 'inherit', transition: 'border-color 0.3s' }}
                    onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
                <div style={{ fontSize: '12px', color: '#666' }}>
                    {formData.description.en && ' EN: ✓'}{formData.description.per && ' DR: ✓'}{formData.description.ps && ' PS: ✓'}
                </div>
            </div>

            {/* PDF File Upload */}
            <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                    <i className="fas fa-file-pdf" style={{ color: '#0f68bb' }}></i>
                    <span>{t('admin.pdfFile', 'PDF File')} {!isEdit && '*'}</span>
                </label>
                {formData.existingPdfFile && !formData.pdfFile && (
                    <div style={{ marginBottom: '15px', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                        <p style={{ margin: 0, fontSize: '13px', color: '#666', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <i className="fas fa-file-pdf" style={{ color: '#e74c3c' }}></i>
                            <span>{t('admin.currentFile', 'Current File')}: </span>
                            {formData.existingPdfFile.url ? (
                              <a href={formData.existingPdfFile.url} target="_blank" rel="noopener noreferrer">
                                {formData.existingPdfFile.filename || formData.existingPdfFile.url.split('/').pop()}
                              </a>
                            ) : (
                              <span>{formData.existingPdfFile.filename || 'PDF'}</span>
                            )}
                        </p>
                    </div>
                )}
                <input
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={handlePdfFileChange}
                    required={!isEdit && !formData.existingPdfFile}
                    style={{ width: '100%', padding: '8px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', transition: 'border-color 0.3s' }}
                    onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
                {formData.pdfFile && (
                    <p style={{ marginTop: '8px', fontSize: '13px', color: '#0f68bb', display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <i className="fas fa-check-circle"></i>
                        <span>{t('admin.selected', 'Selected')}: {formData.pdfFile.name}</span>
                    </p>
                )}
            </div>

            {/* Cover Image Upload - temporarily disabled */}
            {/*
            <div style={{ marginBottom: '30px' }}>
                <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
                    <i className="fas fa-image" style={{ color: '#0f68bb' }}></i>
                    <span>{t('admin.coverImage', 'Cover Image')} ({t('admin.optional', 'Optional')})</span>
                </label>
                {formData.existingCoverImage && !formData.coverImage && (
                    <div style={{ marginBottom: '15px' }}>
                        <img
                            src={getImageUrlFromObject(formData.existingCoverImage)}
                            alt="Current Cover"
                            style={{ maxWidth: '200px', maxHeight: '150px', objectFit: 'cover', borderRadius: '8px' }}
                            onError={(e) => e.target.style.display = 'none'}
                        />
                        <p style={{ marginTop: '8px', fontSize: '13px', color: '#666' }}>{t('admin.currentCoverImage', 'Current Cover Image')}</p>
                    </div>
                )}
                <input
                    type="file"
                    accept="image/*"
                    onChange={handleCoverImageChange}
                    style={{ width: '100%', padding: '8px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', transition: 'border-color 0.3s' }}
                    onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
                {formData.coverImage && (
                    <p style={{ marginTop: '8px', fontSize: '13px', color: '#0f68bb', display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <i className="fas fa-check-circle"></i>
                        <span>{t('admin.selected', 'Selected')}: {formData.coverImage.name}</span>
                    </p>
                )}
            </div>
            */}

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

export default AnnualReportFormContent;

