/**
 * News Form Page
 * Create/Edit news item
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getNewsById, createNews, updateNews } from '../../services/news.service';
import { showSuccessToast, showErrorToast } from '../../utils/errorHandler';
import AdminLayout from '../layouts/AdminLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const NewsForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = !!id;
    const [loading, setLoading] = useState(isEdit);
    const [saving, setSaving] = useState(false);
    
    const [formData, setFormData] = useState({
        title: { en: '', per: '', ps: '' },
        summary: { en: '', per: '', ps: '' },
        content: { en: '', per: '', ps: '' },
        status: 'Draft',
        category: 'General',
        tags: '',
        image: null,
        existingImage: null,
    });

    useEffect(() => {
        if (isEdit) {
            loadNews();
        }
    }, [id]);

    const loadNews = async () => {
        try {
            setLoading(true);
            const news = await getNewsById(id);
            if (news) {
                setFormData({
                    title: news.title || { en: '', per: '', ps: '' },
                    summary: news.summary || { en: '', per: '', ps: '' },
                    content: news.content || { en: '', per: '', ps: '' },
                    status: news.status || 'Draft',
                    category: news.category || 'General',
                    tags: news.tags?.join(', ') || '',
                    image: null,
                    existingImage: news.image,
                });
            }
        } catch (error) {
            showErrorToast('Failed to load news');
            navigate('/admin/news');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (field, value, lang = null) => {
        if (lang) {
            setFormData(prev => ({
                ...prev,
                [field]: { ...prev[field], [lang]: value }
            }));
        } else {
            setFormData(prev => ({ ...prev, [field]: value }));
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData(prev => ({ ...prev, image: file }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);

        try {
            const token = localStorage.getItem('authToken');
            const data = {
                title: formData.title,
                summary: formData.summary,
                content: formData.content,
                status: formData.status,
                category: formData.category,
                tags: formData.tags.split(',').map(t => t.trim()).filter(t => t),
            };

            if (isEdit) {
                await updateNews(id, data, formData.image, token);
                showSuccessToast('News updated successfully');
            } else {
                await createNews(data, formData.image, token);
                showSuccessToast('News created successfully');
            }
            navigate('/admin/news');
        } catch (error) {
            showErrorToast(error.message || 'Failed to save news');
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
            <div className="admin-news-form">
                <h1 style={{ fontSize: '28px', marginBottom: '30px', color: '#2c3e50' }}>
                    {isEdit ? 'Edit News' : 'Create News'}
                </h1>

                <form onSubmit={handleSubmit} style={{ backgroundColor: '#fff', padding: '30px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                    {/* Image Upload */}
                    <div style={{ marginBottom: '30px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Image</label>
                        {formData.existingImage && !formData.image && (
                            <div style={{ marginBottom: '10px' }}>
                                <img
                                    src={formData.existingImage.url || formData.existingImage}
                                    alt="Current"
                                    style={{ maxWidth: '200px', borderRadius: '4px' }}
                                />
                            </div>
                        )}
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                        />
                    </div>

                    {/* Status */}
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Status</label>
                        <select
                            value={formData.status}
                            onChange={(e) => handleChange('status', e.target.value)}
                            style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
                        >
                            <option value="Draft">Draft</option>
                            <option value="Published">Published</option>
                            <option value="Archived">Archived</option>
                        </select>
                    </div>

                    {/* Category */}
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Category</label>
                        <input
                            type="text"
                            value={formData.category}
                            onChange={(e) => handleChange('category', e.target.value)}
                            style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
                        />
                    </div>

                    {/* Tags */}
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Tags (comma-separated)</label>
                        <input
                            type="text"
                            value={formData.tags}
                            onChange={(e) => handleChange('tags', e.target.value)}
                            placeholder="tag1, tag2, tag3"
                            style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
                        />
                    </div>

                    {/* Title - Multilingual */}
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Title *</label>
                        <input
                            type="text"
                            value={formData.title.en}
                            onChange={(e) => handleChange('title', e.target.value, 'en')}
                            placeholder="English Title"
                            required
                            style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', marginBottom: '10px' }}
                        />
                        <input
                            type="text"
                            value={formData.title.per}
                            onChange={(e) => handleChange('title', e.target.value, 'per')}
                            placeholder="Dari Title"
                            style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', marginBottom: '10px' }}
                        />
                        <input
                            type="text"
                            value={formData.title.ps}
                            onChange={(e) => handleChange('title', e.target.value, 'ps')}
                            placeholder="Pashto Title"
                            style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
                        />
                    </div>

                    {/* Summary - Multilingual */}
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Summary *</label>
                        <textarea
                            value={formData.summary.en}
                            onChange={(e) => handleChange('summary', e.target.value, 'en')}
                            placeholder="English Summary"
                            required
                            rows="3"
                            style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', marginBottom: '10px', resize: 'vertical' }}
                        />
                        <textarea
                            value={formData.summary.per}
                            onChange={(e) => handleChange('summary', e.target.value, 'per')}
                            placeholder="Dari Summary"
                            rows="3"
                            style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', marginBottom: '10px', resize: 'vertical' }}
                        />
                        <textarea
                            value={formData.summary.ps}
                            onChange={(e) => handleChange('summary', e.target.value, 'ps')}
                            placeholder="Pashto Summary"
                            rows="3"
                            style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', resize: 'vertical' }}
                        />
                    </div>

                    {/* Content - Multilingual */}
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Content *</label>
                        <textarea
                            value={formData.content.en}
                            onChange={(e) => handleChange('content', e.target.value, 'en')}
                            placeholder="English Content"
                            required
                            rows="8"
                            style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', marginBottom: '10px', resize: 'vertical', fontFamily: 'inherit' }}
                        />
                        <textarea
                            value={formData.content.per}
                            onChange={(e) => handleChange('content', e.target.value, 'per')}
                            placeholder="Dari Content"
                            rows="8"
                            style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', marginBottom: '10px', resize: 'vertical', fontFamily: 'inherit' }}
                        />
                        <textarea
                            value={formData.content.ps}
                            onChange={(e) => handleChange('content', e.target.value, 'ps')}
                            placeholder="Pashto Content"
                            rows="8"
                            style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', resize: 'vertical', fontFamily: 'inherit' }}
                        />
                    </div>

                    {/* Form Actions */}
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                        <button
                            type="button"
                            onClick={() => navigate('/admin/news')}
                            style={{
                                padding: '10px 20px',
                                backgroundColor: '#95a5a6',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                            }}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            style={{
                                padding: '10px 20px',
                                backgroundColor: saving ? '#95a5a6' : '#0f68bb',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: saving ? 'not-allowed' : 'pointer',
                            }}
                        >
                            {saving ? 'Saving...' : isEdit ? 'Update' : 'Create'}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
};

export default NewsForm;



