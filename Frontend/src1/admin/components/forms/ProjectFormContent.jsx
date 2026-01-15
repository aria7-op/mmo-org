import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

const ProjectFormContent = ({ formData, isEdit, onSave, onCancel, loading, onDraftChange, draftData }) => {
  const { t, i18n } = useTranslation();
  const initialLang = i18n.language === 'dr' ? 'per' : (i18n.language === 'ps' ? 'ps' : 'en');
  const [activeLang, setActiveLang] = useState(initialLang);
  const [data, setData] = useState({
    title: { en: '', per: '', ps: '' },
    description: { en: '', per: '', ps: '' },
    startDate: '',
    endDate: '',
    location: '',
    budget: '',
    tags: [],
    order: 0,
    status: 'Published',
  });
  const [coverImage, setCoverImage] = useState(null);
  const [gallery, setGallery] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (formData) {
      setData({
        title: { en: formData?.title?.en || '', per: formData?.title?.per || '', ps: formData?.title?.ps || '' },
        description: { en: formData?.description?.en || '', per: formData?.description?.per || '', ps: formData?.description?.ps || '' },
        startDate: formData.startDate ? formData.startDate.substring(0,10) : '',
        endDate: formData.endDate ? formData.endDate.substring(0,10) : '',
        location: formData.location || '',
        budget: formData.budget || '',
        tags: formData.tags || [],
        order: formData.order ?? 0,
        status: formData.status || 'Published',
      });
    } else if (draftData) {
      setData({
        title: draftData.title || { en: '', per: '', ps: '' },
        description: draftData.description || { en: '', per: '', ps: '' },
        startDate: draftData.startDate || '',
        endDate: draftData.endDate || '',
        location: draftData.location || '',
        budget: draftData.budget || '',
        tags: draftData.tags || [],
        order: draftData.order ?? 0,
        status: draftData.status || 'Published',
      });
    }
  }, [formData?._id]);

  const handleChange = (field, value, lang = null) => {
    let next;
    if (lang) next = { ...data, [field]: { ...data[field], [lang]: value } };
    else next = { ...data, [field]: value };
    setData(next);
    try { onDraftChange && onDraftChange(next); } catch {}
  };

  const handleTags = (value) => {
    const tagsArray = value.split(',').map(v => v.trim()).filter(Boolean);
    setData(prev => ({ ...prev, tags: tagsArray }));
    try { onDraftChange && onDraftChange({ ...data, tags: tagsArray }); } catch {}
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      await onSave(data, { coverImage, gallery });
    } finally { setSaving(false); }
  };

  // Common styles
  const labelStyle = {
    display: 'block',
    marginBottom: '8px',
    fontWeight: '600',
    color: '#374151',
    fontSize: '14px'
  };

  const inputStyle = {
    width: '100%',
    padding: '10px 12px',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '14px',
    transition: 'border-color 0.2s',
    backgroundColor: '#fff'
  };

  const selectStyle = {
    ...inputStyle,
    cursor: 'pointer'
  };

  const textareaStyle = {
    ...inputStyle,
    resize: 'vertical',
    fontFamily: 'inherit'
  };

  return (
    <form onSubmit={handleSubmit} style={{ direction: i18n.language === 'dr' || i18n.language === 'ps' ? 'rtl' : 'ltr' }}>
      {/* Language selector */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', justifyContent: 'center' }}>
        {['en','per','ps'].map(key => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveLang(key)}
            style={{
              padding: '8px 16px',
              borderRadius: '20px',
              border: '1px solid ' + (activeLang === key ? '#0f68bb' : '#e5e7eb'),
              background: activeLang === key ? '#e9f2fb' : '#fff',
              color: activeLang === key ? '#0f68bb' : '#334155',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: '600',
              transition: 'all 0.2s'
            }}
          >{key === 'en' ? 'English' : key === 'per' ? 'Dari' : 'Pashto'}</button>
        ))}
      </div>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
        gap: '20px',
        marginBottom: '20px'
      }}>
        {/* Title - Full Width */}
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>
            <i className="fas fa-heading" style={{ marginRight: '8px', color: '#0f68bb' }}></i>
            Project Title ({activeLang === 'en' ? 'English' : activeLang === 'per' ? 'Dari' : 'Pashto'}) *
          </label>
          <input 
            type="text" 
            value={data.title[activeLang] || ''} 
            onChange={e => handleChange('title', e.target.value, activeLang)} 
            required={activeLang==='en'}
            style={inputStyle}
            placeholder={`Enter project title in ${activeLang === 'en' ? 'English' : activeLang === 'per' ? 'Dari' : 'Pashto'}`}
          />
        </div>

        {/* Start Date */}
        <div>
          <label style={labelStyle}>
            <i className="fas fa-calendar-alt" style={{ marginRight: '8px', color: '#0f68bb' }}></i>
            Start Date
          </label>
          <input 
            type="date" 
            value={data.startDate} 
            onChange={e => handleChange('startDate', e.target.value)} 
            style={inputStyle}
          />
        </div>

        {/* End Date */}
        <div>
          <label style={labelStyle}>
            <i className="fas fa-calendar-check" style={{ marginRight: '8px', color: '#0f68bb' }}></i>
            End Date
          </label>
          <input 
            type="date" 
            value={data.endDate} 
            onChange={e => handleChange('endDate', e.target.value)} 
            style={inputStyle}
            min={data.startDate}
          />
        </div>

        {/* Location */}
        <div>
          <label style={labelStyle}>
            <i className="fas fa-map-marker-alt" style={{ marginRight: '8px', color: '#0f68bb' }}></i>
            Location
          </label>
          <input 
            type="text" 
            value={data.location} 
            onChange={e => handleChange('location', e.target.value)} 
            style={inputStyle}
            placeholder="e.g., Kabul, Afghanistan"
          />
        </div>

        {/* Budget */}
        <div>
          <label style={labelStyle}>
            <i className="fas fa-dollar-sign" style={{ marginRight: '8px', color: '#0f68bb' }}></i>
            Budget
          </label>
          <input 
            type="number" 
            value={data.budget} 
            onChange={e => handleChange('budget', Number(e.target.value))} 
            style={inputStyle}
            placeholder="0.00"
            min="0"
            step="0.01"
          />
        </div>

        {/* Tags */}
        <div>
          <label style={labelStyle}>
            <i className="fas fa-tags" style={{ marginRight: '8px', color: '#0f68bb' }}></i>
            Tags (comma separated)
          </label>
          <input 
            type="text" 
            value={data.tags.join(', ')} 
            onChange={e => handleTags(e.target.value)} 
            style={inputStyle}
            placeholder="e.g., education, health, infrastructure"
          />
        </div>

        {/* Status */}
        <div>
          <label style={labelStyle}>
            <i className="fas fa-flag" style={{ marginRight: '8px', color: '#0f68bb' }}></i>
            Status
          </label>
          <select 
            value={data.status} 
            onChange={e => handleChange('status', e.target.value)}
            style={selectStyle}
          >
            <option value="Draft">Draft</option>
            <option value="Published">Published</option>
            <option value="Archived">Archived</option>
          </select>
        </div>

        {/* Order */}
        <div>
          <label style={labelStyle}>
            <i className="fas fa-sort-numeric-up" style={{ marginRight: '8px', color: '#0f68bb' }}></i>
            Display Order
          </label>
          <input 
            type="number" 
            value={data.order} 
            onChange={e => handleChange('order', Number(e.target.value))} 
            style={inputStyle}
            placeholder="0"
            min="0"
          />
        </div>

        {/* Cover Image */}
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>
            <i className="fas fa-image" style={{ marginRight: '8px', color: '#0f68bb' }}></i>
            Cover Image
          </label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <input 
              type="file" 
              accept="image/*" 
              onChange={e => setCoverImage(e.target.files?.[0] || null)} 
              style={{
                ...inputStyle,
                width: 'auto',
                padding: '8px 12px'
              }}
            />
            {coverImage && (
              <span style={{ fontSize: '13px', color: '#6b7280' }}>
                {coverImage.name}
              </span>
            )}
          </div>
        </div>

        {/* Gallery Images */}
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>
            <i className="fas fa-images" style={{ marginRight: '8px', color: '#0f68bb' }}></i>
            Gallery Images
          </label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <input 
              type="file" 
              accept="image/*" 
              multiple 
              onChange={e => setGallery(Array.from(e.target.files || []))} 
              style={{
                ...inputStyle,
                width: 'auto',
                padding: '8px 12px'
              }}
            />
            {gallery.length > 0 && (
              <span style={{ fontSize: '13px', color: '#6b7280' }}>
                {gallery.length} file(s) selected
              </span>
            )}
          </div>
        </div>

        {/* Description - Full Width */}
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>
            <i className="fas fa-align-left" style={{ marginRight: '8px', color: '#0f68bb' }}></i>
            Description ({activeLang === 'en' ? 'English' : activeLang === 'per' ? 'Dari' : 'Pashto'})
          </label>
          <textarea 
            rows={4} 
            value={data.description[activeLang] || ''} 
            onChange={e => handleChange('description', e.target.value, activeLang)}
            style={textareaStyle}
            placeholder={`Enter project description in ${activeLang === 'en' ? 'English' : activeLang === 'per' ? 'Dari' : 'Pashto'}`}
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ 
        marginTop: '24px', 
        display: 'flex', 
        gap: '12px', 
        justifyContent: 'flex-end',
        paddingTop: '20px',
        borderTop: '1px solid #e5e7eb'
      }}>
        <button 
          type="button" 
          onClick={onCancel}
          style={{
            padding: '10px 20px',
            background: '#f3f4f6',
            color: '#374151',
            border: '1px solid #d1d5db',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            transition: 'background-color 0.2s'
          }}
          onMouseOver={(e) => e.target.style.backgroundColor = '#e5e7eb'}
          onMouseOut={(e) => e.target.style.backgroundColor = '#f3f4f6'}
        >
          {t('admin.cancel','Cancel')}
        </button>
        <button 
          type="submit" 
          disabled={saving || loading} 
          style={{
            padding: '10px 20px',
            background: saving || loading ? '#9ca3af' : '#0f68bb',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            cursor: saving || loading ? 'not-allowed' : 'pointer',
            fontSize: '14px',
            fontWeight: '600',
            transition: 'background-color 0.2s',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
          onMouseOver={(e) => {
            if (!saving && !loading) e.target.style.backgroundColor = '#0d5ba0';
          }}
          onMouseOut={(e) => {
            if (!saving && !loading) e.target.style.backgroundColor = '#0f68bb';
          }}
        >
          {saving || loading && <i className="fas fa-spinner fa-spin"></i>}
          {saving || loading ? t('admin.saving','Saving...') : isEdit ? t('admin.update','Update') : t('admin.create','Create')}
        </button>
      </div>
    </form>
  );
};

export default ProjectFormContent;