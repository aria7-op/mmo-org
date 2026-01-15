/**
 * Gallery Form Content Component
 * Form content for create/edit gallery item (used in modal)
 */

import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { showErrorToast } from '../../../utils/errorHandler';
import { getImageUrlFromObject } from '../../../utils/apiUtils';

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

const MultilingualInput = ({ formData, handleChange, field, placeholder, required = false, rows = null, activeLang = 'en' }) => (
    <>
        {rows ? (
            <>
                <textarea
                    value={formData[field]?.[activeLang] || ''}
                    onChange={(e) => handleChange(field, e.target.value, activeLang)}
                    placeholder={(placeholder && placeholder[activeLang]) || ''}
                    required={required && activeLang === 'en'}
                    rows={rows}
                    style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', resize: 'vertical', fontFamily: 'inherit', transition: 'border-color 0.3s' }}
                    onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
            </>
        ) : (
            <>
                <input
                    type="text"
                    value={formData[field]?.[activeLang] || ''}
                    onChange={(e) => handleChange(field, e.target.value, activeLang)}
                    placeholder={(placeholder && placeholder[activeLang]) || ''}
                    required={required && activeLang === 'en'}
                    style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', transition: 'border-color 0.3s' }}
                    onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
            </>
        )}
    </>
);

const GalleryFormContent = ({ formData: initialFormData, isEdit, onSave, onCancel, loading: saving, onDraftChange, draftData }) => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    const initialLang = i18n.language === 'dr' ? 'per' : (i18n.language === 'ps' ? 'ps' : 'en');
    const [activeLang, setActiveLang] = useState(initialLang);
    const [formData, setFormData] = useState({
        title: { en: '', per: '', ps: '' },
        description: { en: '', per: '', ps: '' },
        category: { en: 'Events', per: 'رویدادها', ps: 'پیښې' },
        image: null,
        existingImage: null,
    });
    
    // Track the last item ID we initialized for to prevent unnecessary re-initialization
    const lastInitializedIdRef = useRef(null);

    useEffect(() => {
        // Get a stable identifier for the current form state
        const currentId = initialFormData?._id ? String(initialFormData._id) : 'create';
        
        // Only re-initialize if we haven't initialized for this ID yet
        if (lastInitializedIdRef.current !== currentId) {
            if (initialFormData) {
                // Try to get image from item.image first, then from item.images array
                let existingImage = initialFormData.image;
                if (!existingImage && initialFormData.images && Array.isArray(initialFormData.images) && initialFormData.images.length > 0) {
                    existingImage = initialFormData.images[0]; // Use first image from array
                }
                
                // Ensure category is properly formatted
                let categoryData = initialFormData.category;
                if (!categoryData || typeof categoryData !== 'object') {
                    categoryData = { en: 'Events', per: 'رویدادها', ps: 'پیښې' };
                } else {
                    // Ensure all language fields exist
                    categoryData = {
                        en: categoryData.en || '',
                        per: categoryData.per || '',
                        ps: categoryData.ps || ''
                    };
                }
                
                setFormData({
                    title: initialFormData.title || { en: '', per: '', ps: '' },
                    description: initialFormData.description || { en: '', per: '', ps: '' },
                    category: categoryData,
                    image: null,
                    existingImage: existingImage,
                });
            } else if (draftData) {
                setFormData({
                    title: draftData.title || { en: '', per: '', ps: '' },
                    description: draftData.description || { en: '', per: '', ps: '' },
                    category: draftData.category || { en: 'Events', per: 'رویدادها', ps: 'پیښې' },
                    image: draftData.image || null,
                    existingImage: draftData.existingImage || null,
                });
            } else {
                setFormData({
                    title: { en: '', per: '', ps: '' },
                    description: { en: '', per: '', ps: '' },
                    category: { en: 'Events', per: 'رویدادها', ps: 'پیښې' },
                    image: null,
                    existingImage: null,
                });
            }
            
            // Update the ref to track this initialization
            lastInitializedIdRef.current = currentId;
        }
        // Only depend on the item ID, not the entire initialFormData object
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initialFormData?._id]);

    const handleChange = (field, value, lang = null) => {
        if (lang) {
            setFormData(prev => ({
                ...prev,
                [field]: {
                    en: prev[field]?.en || '',
                    per: prev[field]?.per || '',
                    ps: prev[field]?.ps || '',
                    [lang]: value
                }
            }));
        } else {
            setFormData(prev => ({ ...prev, [field]: value }));
        }
        try { onDraftChange && onDraftChange({ ...formData, [field]: lang ? { ...formData[field], [lang]: value } : value }); } catch {}
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setFormData(prev => ({ ...prev, image: file }));
        try { onDraftChange && onDraftChange({ ...formData, image: file }); } catch {}
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.title.en || !formData.description.en || !formData.category.en) {
            showErrorToast(t('admin.fillRequiredFields', 'Please fill in all required fields'));
            return;
        }

        // Ensure category is properly formatted and has required English value
        let categoryData = formData.category && typeof formData.category === 'object' 
            ? {
                en: (formData.category.en || '').trim(),
                per: (formData.category.per || '').trim(),
                ps: (formData.category.ps || '').trim()
            }
            : { en: 'Events', per: 'رویدادها', ps: 'پیښې' };
        
        // Fallback to default if English category is empty
        if (!categoryData.en || categoryData.en.length === 0) {
            categoryData = { en: 'Events', per: 'رویدادها', ps: 'پیښې' };
        }

        const data = {
            title: formData.title,
            description: formData.description,
            category: categoryData,
        };

        // Debug logging in development
        if (import.meta.env.DEV) {
            console.log('[GalleryFormContent] Submitting data:', {
                title: data.title,
                description: data.description,
                category: data.category,
                hasImage: !!formData.image
            });
        }

        try {
            await onSave(data, formData.image);
        } catch (error) {
            showErrorToast(error.message || t('admin.failedToSaveGalleryItem', 'Failed to save gallery item'));
            throw error;
        }
    };

    return (
        <form onSubmit={handleSubmit} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
            {/* Language selector */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                {['en','per','ps'].map(key => (
                    <button
                        key={key}
                        type="button"
                        onClick={() => setActiveLang(key)}
                        style={{
                            padding: '6px 10px',
                            borderRadius: 16,
                            border: '1px solid ' + (activeLang === key ? '#0f68bb' : '#e5e7eb'),
                            background: activeLang === key ? '#e9f2fb' : '#fff',
                            color: activeLang === key ? '#0f68bb' : '#334155',
                            cursor: 'pointer',
                            fontSize: 12,
                            fontWeight: 600,
                        }}
                    >{key === 'en' ? 'English' : key === 'per' ? 'Dari' : 'Pashto'}</button>
                ))}
            </div>

            <FormFieldWrapper label={`${t('admin.title', 'Title')} *`} icon="fa-heading">
                <MultilingualInput activeLang={activeLang} formData={formData} handleChange={handleChange} field="title" placeholder={{ en: t('admin.englishTitle', 'English Title'), per: t('admin.dariTitle', 'Dari Title'), ps: t('admin.pashtoTitle', 'Pashto Title') }} required />
            </FormFieldWrapper>

            <FormFieldWrapper label={`${t('admin.description', 'Description')} *`} icon="fa-file-alt">
                <MultilingualInput activeLang={activeLang} formData={formData} handleChange={handleChange} field="description" placeholder={{ en: t('admin.englishDescription', 'English Description'), per: t('admin.dariDescription', 'Dari Description'), ps: t('admin.pashtoDescription', 'Pashto Description') }} required rows={6} />
            </FormFieldWrapper>

            <FormFieldWrapper label={`${t('admin.category', 'Category')} *`} icon="fa-folder">
                <MultilingualInput activeLang={activeLang} formData={formData} handleChange={handleChange} field="category" placeholder={{ en: t('admin.englishCategory', 'English Category (e.g., Events)'), per: t('admin.dariCategory', 'Dari Category'), ps: t('admin.pashtoCategory', 'Pashto Category') }} required />
            </FormFieldWrapper>

            <FormFieldWrapper label={`${t('admin.image', 'Image')} *`} icon="fa-image">
                {formData.existingImage && !formData.image && (
                    <div style={{ marginBottom: '15px' }}>
                        <img
                            src={getImageUrlFromObject(formData.existingImage)}
                            alt="Current Gallery"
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
                    required={!isEdit || !formData.existingImage}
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

export default GalleryFormContent;
