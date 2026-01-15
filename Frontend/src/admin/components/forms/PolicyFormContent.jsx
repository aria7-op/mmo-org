/**
 * Policy Form Content Component
 * Form content for create/edit policy (used in modal)
 */

import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { showErrorToast } from '../../../utils/errorHandler';
import { sanitizeByType } from '../../../utils/inputSanitizer';

// Move components outside to prevent re-creation on each render
const FormFieldWrapper = ({ children, label, icon }) => (
    <div style={{ marginBottom: '24px' }}>
        <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
            <i className={`fas ${icon}`} style={{ color: '#0f68bb' }}></i>
            <span>{label}</span>
        </label>
        {children}
    </div>
);

const MultilingualInput = ({ formData, handleChange, field, placeholder, required = false, rows = null }) => (
    <>
        <input
            type={rows ? 'hidden' : 'text'}
            value={sanitizeByType(formData[field]?.en || '', 'text') || ''}
            onChange={(e) => handleChange(field, e.target.value, 'en')}
            placeholder={sanitizeByType(placeholder?.en || '', 'text') || ''}
            required={required}
            style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', marginBottom: '10px', fontSize: '14px', transition: 'border-color 0.3s', display: rows ? 'none' : 'block' }}
            onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
            onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
        />
        {rows ? (
            <textarea
                value={sanitizeByType(formData[field]?.en || '', 'textarea') || ''}
                onChange={(e) => handleChange(field, e.target.value, 'en')}
                placeholder={sanitizeByType(placeholder?.en || '', 'textarea') || ''}
                required={required}
                rows={rows}
                style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', marginBottom: '10px', fontSize: '14px', resize: 'vertical', fontFamily: 'inherit', transition: 'border-color 0.3s' }}
                onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
            />
        ) : null}
        <input
            type={rows ? 'hidden' : 'text'}
            value={sanitizeByType(formData[field]?.per || '', 'text') || ''}
            onChange={(e) => handleChange(field, e.target.value, 'per')}
            placeholder={sanitizeByType(placeholder?.per || '', 'text') || ''}
            style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', marginBottom: '10px', fontSize: '14px', transition: 'border-color 0.3s', display: rows ? 'none' : 'block' }}
            onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
            onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
        />
        {rows ? (
            <textarea
                value={sanitizeByType(formData[field]?.per || '', 'textarea') || ''}
                onChange={(e) => handleChange(field, e.target.value, 'per')}
                placeholder={sanitizeByType(placeholder?.per || '', 'textarea') || ''}
                rows={rows}
                style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', marginBottom: '10px', fontSize: '14px', resize: 'vertical', fontFamily: 'inherit', transition: 'border-color 0.3s' }}
                onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
            />
        ) : null}
        <input
            type={rows ? 'hidden' : 'text'}
            value={sanitizeByType(formData[field]?.ps || '', 'text') || ''}
            onChange={(e) => handleChange(field, e.target.value, 'ps')}
            placeholder={sanitizeByType(placeholder?.ps || '', 'text') || ''}
            style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', transition: 'border-color 0.3s', display: rows ? 'none' : 'block' }}
            onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
            onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
        />
        {rows ? (
            <textarea
                value={sanitizeByType(formData[field]?.ps || '', 'textarea') || ''}
                onChange={(e) => handleChange(field, e.target.value, 'ps')}
                placeholder={sanitizeByType(placeholder?.ps || '', 'textarea') || ''}
                rows={rows}
                style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', resize: 'vertical', fontFamily: 'inherit', transition: 'border-color 0.3s' }}
                onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
            />
        ) : null}
    </>
);

const PolicyFormContent = ({ formData: initialFormData, isEdit, onSave, onCancel, loading: saving, onDraftChange, draftData }) => {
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
        content: { en: '', per: '', ps: '' },
        category: { en: 'HR Policy', per: 'سیاست منابع انسانی', ps: 'د بشري سرچینو پالیسي' },
        status: 'Published',
        pdfFile: null,
        existingPdfFile: null,
    });
    // Track the last item ID we initialized for to prevent unnecessary re-initialization
    const lastInitializedIdRef = useRef(null);

    useEffect(() => {
        // Get a stable identifier for the current form state
        const currentId = initialFormData?._id ? String(initialFormData._id) : 'create';

        if (lastInitializedIdRef.current !== currentId) {
            if (initialFormData) {
                setFormData({
                    title: initialFormData.title || { en: '', per: '', ps: '' },
                    content: initialFormData.content || { en: '', per: '', ps: '' },
                    category: initialFormData.category || { en: 'HR Policy', per: 'سیاست منابع انسانی', ps: 'د بشري سرچینو پالیسي' },
                    status: initialFormData.status || 'Published',
                    pdfFile: null,
                    existingPdfFile: initialFormData.file,
                });
                lastInitializedIdRef.current = currentId;
            } else if (draftData && Object.keys(draftData).length) {
                setFormData(prev => ({
                    title: draftData.title || prev.title,
                    content: draftData.content || prev.content,
                    category: draftData.category || prev.category,
                    status: draftData.status || prev.status,
                    pdfFile: null,
                    existingPdfFile: draftData.existingPdfFile || prev.existingPdfFile,
                }));
                lastInitializedIdRef.current = currentId;
            } else {
                setFormData({
                    title: { en: '', per: '', ps: '' },
                    content: { en: '', per: '', ps: '' },
                    category: { en: 'HR Policy', per: 'سیاست منابع انسانی', ps: 'د بشري سرچینو پالیسي' },
                    status: 'Published',
                    pdfFile: null,
                    existingPdfFile: null,
                });
                lastInitializedIdRef.current = currentId;
            }
        }
        // Only depend on the item ID, not the entire initialFormData object
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initialFormData?._id, draftData]);

    // Auto-save draft when form changes, but avoid loops
    useEffect(() => {
        if (!onDraftChange) return;
        try {
            const current = JSON.stringify(formData || {});
            const cached = JSON.stringify(draftData || {});
            if (current !== cached) onDraftChange(formData);
        } catch {
            onDraftChange(formData);
        }
    }, [formData]);

    const handleChange = (field, value, lang = null) => {
        const fieldType = field === 'content' ? 'textarea' : 'text';
        const sanitizedValue = sanitizeByType(value, fieldType);

        if (lang) {
            setFormData(prev => ({ ...prev, [field]: { ...prev[field], [lang]: sanitizedValue } }));
        } else {
            setFormData(prev => ({ ...prev, [field]: sanitizedValue }));
        }
    };

    const handleFileChange = (e) => {
        setFormData(prev => ({ ...prev, pdfFile: e.target.files[0] }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.title.en || !formData.content.en || !formData.category.en) {
            showErrorToast(t('admin.fillRequiredFields', 'Please fill in all required fields'));
            return;
        }

        const data = {
            title: formData.title,
            content: formData.content,
            category: formData.category,
            status: formData.status,
        };

        try {
            await onSave(data, formData.pdfFile);
        } catch (error) {
            showErrorToast(error.message || t('admin.failedToSavePolicy', 'Failed to save policy'));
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

            <FormFieldWrapper label={`${t('admin.title', 'Title')} *`} icon="fa-heading">
                <input
                    type="text"
                    value={formData.title?.[activeLang] || ''}
                    onChange={(e) => handleChange('title', e.target.value, activeLang)}
                    placeholder={`${activeLang === 'en' ? 'English' : activeLang === 'per' ? 'Dari' : 'Pashto'} ${t('admin.title', 'Title')}`}
                    required
                    style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', transition: 'border-color 0.3s' }}
                    onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
                <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                    {formData.title.en && ' EN: ✓'}{formData.title.per && ' DR: ✓'}{formData.title.ps && ' PS: ✓'}
                </div>
            </FormFieldWrapper>

            <FormFieldWrapper label={`${t('admin.content', 'Content')} *`} icon="fa-file-alt">
                <textarea
                    value={formData.content?.[activeLang] || ''}
                    onChange={(e) => handleChange('content', e.target.value, activeLang)}
                    placeholder={`${activeLang === 'en' ? 'English' : activeLang === 'per' ? 'Dari' : 'Pashto'} ${t('admin.content', 'Content')}`}
                    required
                    rows={6}
                    style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', resize: 'vertical', fontFamily: 'inherit', transition: 'border-color 0.3s' }}
                    onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
                <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                    {formData.content.en && ' EN: ✓'}{formData.content.per && ' DR: ✓'}{formData.content.ps && ' PS: ✓'}
                </div>
            </FormFieldWrapper>

            <FormFieldWrapper label={`${t('admin.category', 'Category')} *`} icon="fa-folder">
                <input
                    type="text"
                    value={formData.category?.[activeLang] || ''}
                    onChange={(e) => handleChange('category', e.target.value, activeLang)}
                    placeholder={`${activeLang === 'en' ? 'English' : activeLang === 'per' ? 'Dari' : 'Pashto'} ${t('admin.category', 'Category')}`}
                    required
                    style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', transition: 'border-color 0.3s' }}
                    onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
                <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                    {formData.category.en && ' EN: ✓'}{formData.category.per && ' DR: ✓'}{formData.category.ps && ' PS: ✓'}
                </div>
            </FormFieldWrapper>

            <FormFieldWrapper label={`${t('admin.status', 'Status')} *`} icon="fa-info-circle">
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
                </select>
            </FormFieldWrapper>

            <FormFieldWrapper label={`${t('admin.pdfFile', 'PDF File')} (${t('admin.optional', 'Optional')})`} icon="fa-file-pdf">
                {formData.existingPdfFile && !formData.pdfFile && (
                    <div style={{ marginBottom: '15px', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                        <p style={{ margin: 0, fontSize: '13px', color: '#666', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <i className="fas fa-file-pdf" style={{ color: '#e74c3c' }}></i>
                            <span>{t('admin.currentFile', 'Current File')}: {formData.existingPdfFile.filename || formData.existingPdfFile.url?.split('/').pop() || 'PDF'}</span>
                        </p>
                    </div>
                )}
                <input
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={handleFileChange}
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
            </FormFieldWrapper>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', paddingTop: '20px', borderTop: '1px solid #e5e7eb', flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                <button type="button" onClick={onCancel} disabled={saving} style={{ padding: '12px 24px', backgroundColor: '#95a5a6', color: '#fff', border: 'none', borderRadius: '8px', cursor: saving ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: '600', transition: 'all 0.3s', display: 'flex', alignItems: 'center', gap: '8px', flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                    <i className="fas fa-times"></i>
                    <span>{t('admin.cancel', 'Cancel')}</span>
                </button>
                <button type="submit" disabled={saving} style={{ padding: '12px 24px', backgroundColor: saving ? '#95a5a6' : '#0f68bb', color: '#fff', border: 'none', borderRadius: '8px', cursor: saving ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: '600', transition: 'all 0.3s', display: 'flex', alignItems: 'center', gap: '8px', flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                    {saving ? <><i className="fas fa-spinner fa-spin"></i><span>{t('admin.saving', 'Saving...')}</span></> : <><i className="fas fa-save"></i><span>{isEdit ? t('admin.update', 'Update') : t('admin.create', 'Create')}</span></>}
                </button>
            </div>
        </form>
    );
};

export default PolicyFormContent;

