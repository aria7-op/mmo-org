import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getProgramById, createProgram, updateProgram } from '../../services/programs.service';
import { showSuccessToast, showErrorToast } from '../../utils/errorHandler';
import AdminLayout from '../layouts/AdminLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const ProgramsForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = !!id;
    const [loading, setLoading] = useState(isEdit);
    const [saving, setSaving] = useState(false);
    
    const [formData, setFormData] = useState({
        name: { en: '', per: '', ps: '' },
        description: { en: '', per: '', ps: '' },
        focusArea: '',
        provinces: [],
    });

    useEffect(() => {
        if (isEdit) loadProgram();
    }, [id]);

    const loadProgram = async () => {
        try {
            setLoading(true);
            const program = await getProgramById(id);
            if (program) {
                setFormData({
                    name: program.name || { en: '', per: '', ps: '' },
                    description: program.description || { en: '', per: '', ps: '' },
                    focusArea: program.focusArea || '',
                    provinces: program.provinces || [],
                });
            }
        } catch (error) {
            showErrorToast('Failed to load program');
            navigate('/admin/programs');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (field, value, lang = null) => {
        if (lang) {
            setFormData(prev => ({ ...prev, [field]: { ...prev[field], [lang]: value } }));
        } else {
            setFormData(prev => ({ ...prev, [field]: value }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const token = localStorage.getItem('authToken');
            if (isEdit) {
                await updateProgram(id, formData, token);
                showSuccessToast('Program updated successfully');
            } else {
                await createProgram(formData, token);
                showSuccessToast('Program created successfully');
            }
            navigate('/admin/programs');
        } catch (error) {
            showErrorToast(error.message || 'Failed to save program');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <AdminLayout><LoadingSpinner /></AdminLayout>;

    return (
        <AdminLayout>
            <div className="admin-programs-form">
                <h1 style={{ fontSize: '28px', marginBottom: '30px', color: '#2c3e50' }}>
                    {isEdit ? 'Edit Program' : 'Create Program'}
                </h1>
                <form onSubmit={handleSubmit} style={{ backgroundColor: '#fff', padding: '30px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Name *</label>
                        <input type="text" value={formData.name.en} onChange={(e) => handleChange('name', e.target.value, 'en')} placeholder="English Name" required style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', marginBottom: '10px' }} />
                        <input type="text" value={formData.name.per} onChange={(e) => handleChange('name', e.target.value, 'per')} placeholder="Dari Name" style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', marginBottom: '10px' }} />
                        <input type="text" value={formData.name.ps} onChange={(e) => handleChange('name', e.target.value, 'ps')} placeholder="Pashto Name" style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }} />
                    </div>
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                        <button type="button" onClick={() => navigate('/admin/programs')} style={{ padding: '10px 20px', backgroundColor: '#95a5a6', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
                        <button type="submit" disabled={saving} style={{ padding: '10px 20px', backgroundColor: saving ? '#95a5a6' : '#0f68bb', color: '#fff', border: 'none', borderRadius: '4px', cursor: saving ? 'not-allowed' : 'pointer' }}>
                            {saving ? 'Saving...' : isEdit ? 'Update' : 'Create'}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
};

export default ProgramsForm;



