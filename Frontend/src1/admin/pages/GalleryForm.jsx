/**
 * Gallery Form Page
 * Create/Edit gallery item
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getGalleryItemById, createGalleryItem, updateGalleryItem } from '../../services/resources.service';
import { showSuccessToast, showErrorToast } from '../../utils/errorHandler';
import { useTranslation } from 'react-i18next';
import AdminLayout from '../layouts/AdminLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getImageUrlFromObject } from '../../utils/apiUtils';

// Move FormFieldWrapper outside component to prevent re-creation on each render
const FormFieldWrapper = ({ children, label, icon }) => (
    <div style={{ marginBottom: '24px' }}>
        <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontWeight: '600', color: '#2c3e50', gap: '8px' }}>
            <i className={`fas ${icon}`} style={{ color: '#0f68bb' }}></i>
            <span>{label}</span>
        </label>
        {children}
    </div>
);

const GalleryForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    const isEdit = !!id;
    const [loading, setLoading] = useState(isEdit);
    const [saving, setSaving] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    
    const [formData, setFormData] = useState({
        title: { en: '', per: '', ps: '' },
        description: { en: '', per: '', ps: '' },
        category: { en: 'Events', per: 'رویدادها', ps: 'پیښې' },
        image: null,
        existingImage: null,
    });

    useEffect(() => {
        if (isEdit) {
            loadGalleryItem();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const loadGalleryItem = async () => {
        try {
            setLoading(true);
            const item = await getGalleryItemById(id);
            if (item) {
                // Ensure category is properly formatted
                let categoryData = item.category;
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
                    title: item.title || { en: '', per: '', ps: '' },
                    description: item.description || { en: '', per: '', ps: '' },
                    category: categoryData,
                    image: null,
                    existingImage: item.image,
                });
            }
        } catch (error) {
            showErrorToast(t('admin.errorLoadingGallery', 'Failed to load gallery item'));
            navigate('/admin/gallery');
        } finally {
            setLoading(false);
        }
    };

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
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                showErrorToast(t('admin.invalidImage', 'Please select a valid image file'));
                return;
            }
            const MAX_MB = 5;
            if (file.size > MAX_MB * 1024 * 1024) {
                showErrorToast(t('admin.imageTooLarge', 'Image must be under 5MB'));
                return;
            }
            setFormData(prev => ({ ...prev, image: file }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.title.en || !formData.description.en || !formData.category.en) {
            showErrorToast(t('admin.fillRequiredFields', 'Please fill in all required fields'));
            return;
        }

        setSaving(true);

        try {
            const token = localStorage.getItem('authToken');
            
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
                console.log('[GalleryForm] Submitting data:', {
                    isEdit,
                    id: id || 'new',
                    title: data.title,
                    description: data.description,
                    category: data.category,
                    hasImage: !!formData.image
                });
            }

            if (isEdit) {
                await updateGalleryItem(id, data, formData.image, token);
                showSuccessToast(t('admin.galleryItemUpdated', 'Gallery item updated successfully'));
            } else {
                await createGalleryItem(data, formData.image, token);
                showSuccessToast(t('admin.galleryItemCreated', 'Gallery item created successfully'));
            }
            navigate('/admin/gallery');
        } catch (error) {
            showErrorToast(error.message || t('admin.failedToSaveGalleryItem', 'Failed to save gallery item'));
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <AdminLayout>
                <LoadingSpinner />
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="admin-gallery-form" style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
                <h1 style={{ fontSize: '28px', marginBottom: '30px', color: '#2c3e50' }}>
                    {isEdit ? t('admin.editGalleryItem', 'Edit Gallery Item') : t('admin.createGalleryItem', 'Create Gallery Item')}
                </h1>

                <form onSubmit={handleSubmit} style={{ backgroundColor: '#fff', padding: '30px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                    {/* Title - Multilingual */}
                    <FormFieldWrapper label={`${t('admin.title', 'Title')} *`} icon="fa-heading">
                        <input
                            type="text"
                            value={formData.title.en}
                            onChange={(e) => handleChange('title', e.target.value, 'en')}
                            placeholder={t('admin.englishTitle', 'English Title')}
                            required
                            style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', marginBottom: '10px', fontSize: '14px', transition: 'border-color 0.3s' }}
                            onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                            onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                        <input
                            type="text"
                            value={formData.title.per}
                            onChange={(e) => handleChange('title', e.target.value, 'per')}
                            placeholder={t('admin.dariTitle', 'Dari Title')}
                            style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', marginBottom: '10px', fontSize: '14px', transition: 'border-color 0.3s' }}
                            onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                            onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                        <input
                            type="text"
                            value={formData.title.ps}
                            onChange={(e) => handleChange('title', e.target.value, 'ps')}
                            placeholder={t('admin.pashtoTitle', 'Pashto Title')}
                            style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', transition: 'border-color 0.3s' }}
                            onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                            onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                    </FormFieldWrapper>

                    {/* Description - Multilingual */}
                    <FormFieldWrapper label={`${t('admin.description', 'Description')} *`} icon="fa-file-alt">
                        <textarea
                            value={formData.description.en}
                            onChange={(e) => handleChange('description', e.target.value, 'en')}
                            placeholder={t('admin.englishDescription', 'English Description')}
                            required
                            rows={6}
                            style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', marginBottom: '10px', fontSize: '14px', resize: 'vertical', fontFamily: 'inherit', transition: 'border-color 0.3s' }}
                            onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                            onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                        <textarea
                            value={formData.description.per}
                            onChange={(e) => handleChange('description', e.target.value, 'per')}
                            placeholder={t('admin.dariDescription', 'Dari Description')}
                            rows={6}
                            style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', marginBottom: '10px', fontSize: '14px', resize: 'vertical', fontFamily: 'inherit', transition: 'border-color 0.3s' }}
                            onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                            onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                        <textarea
                            value={formData.description.ps}
                            onChange={(e) => handleChange('description', e.target.value, 'ps')}
                            placeholder={t('admin.pashtoDescription', 'Pashto Description')}
                            rows={6}
                            style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', resize: 'vertical', fontFamily: 'inherit', transition: 'border-color 0.3s' }}
                            onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                            onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                    </FormFieldWrapper>

                    {/* Category - Multilingual */}
                    <FormFieldWrapper label={`${t('admin.category', 'Category')} *`} icon="fa-folder">
                        <input
                            type="text"
                            value={formData.category.en}
                            onChange={(e) => handleChange('category', e.target.value, 'en')}
                            placeholder={t('admin.englishCategory', 'English Category (e.g., Events)')}
                            required
                            style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', marginBottom: '10px', fontSize: '14px', transition: 'border-color 0.3s' }}
                            onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                            onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                        <input
                            type="text"
                            value={formData.category.per}
                            onChange={(e) => handleChange('category', e.target.value, 'per')}
                            placeholder={t('admin.dariCategory', 'Dari Category')}
                            style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', marginBottom: '10px', fontSize: '14px', transition: 'border-color 0.3s' }}
                            onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                            onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                        <input
                            type="text"
                            value={formData.category.ps}
                            onChange={(e) => handleChange('category', e.target.value, 'ps')}
                            placeholder={t('admin.pashtoCategory', 'Pashto Category')}
                            style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', transition: 'border-color 0.3s' }}
                            onFocus={(e) => e.target.style.borderColor = '#0f68bb'}
                            onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                    </FormFieldWrapper>

                    {/* Image */}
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
                        {uploadProgress > 0 && uploadProgress < 100 && (
                            <div style={{ marginTop: '10px' }}>
                                <div style={{ height: '8px', background: '#e5e7eb', borderRadius: '6px', overflow: 'hidden' }}>
                                    <div style={{ width: `${uploadProgress}%`, height: '100%', background: '#0f68bb' }} />
                                </div>
                                <p style={{ marginTop: '6px', fontSize: '13px', color: '#666' }}>{uploadProgress}%</p>
                            </div>
                        )}
                    </FormFieldWrapper>

                    {/* Form Actions */}
                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', paddingTop: '20px', borderTop: '1px solid #e5e7eb', flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                        <button
                            type="button"
                            onClick={() => navigate('/admin/gallery')}
                            disabled={saving}
                            style={{ padding: '12px 24px', backgroundColor: '#95a5a6', color: '#fff', border: 'none', borderRadius: '8px', cursor: saving ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: '600', transition: 'all 0.3s', display: 'flex', alignItems: 'center', gap: '8px', flexDirection: isRTL ? 'row-reverse' : 'row' }}
                        >
                            <i className="fas fa-times"></i>
                            <span>{t('admin.cancel', 'Cancel')}</span>
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            style={{ padding: '12px 24px', backgroundColor: saving ? '#95a5a6' : '#0f68bb', color: '#fff', border: 'none', borderRadius: '8px', cursor: saving ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: '600', transition: 'all 0.3s', display: 'flex', alignItems: 'center', gap: '8px', flexDirection: isRTL ? 'row-reverse' : 'row' }}
                        >
                            {saving ? <><i className="fas fa-spinner fa-spin"></i><span>{t('admin.saving', 'Saving...')}</span></> : <><i className="fas fa-save"></i><span>{isEdit ? t('admin.update', 'Update') : t('admin.create', 'Create')}</span></>}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
};

export default GalleryForm;

