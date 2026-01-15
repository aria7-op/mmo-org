/**
 * Focus Areas List Page
 * List all focus areas with CRUD operations
 */

import React, { useState, useEffect, useRef } from 'react';
import { useFocusAreas } from '../../hooks/useFocusAreas';
import { deleteFocusArea, getFocusAreaById, createFocusArea, updateFocusArea, updateFocusAreaStatus } from '../../services/programs.service';
import { formatMultilingualContent, getImageUrlFromObject } from '../../utils/apiUtils';
import { showSuccessToast, showErrorToast } from '../../utils/errorHandler';
import { useTranslation } from 'react-i18next';
import AdminLayout from '../layouts/AdminLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import FocusAreaFormModal from '../components/FocusAreaFormModal';
import { draftManager } from '../../utils/draftManager';
import FocusAreaFormContent from '../components/forms/FocusAreaFormContent';

// Component for handling image with error fallback
const ImageCell = ({ imageUrl, alt, t }) => {
    const [imageError, setImageError] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);
    const loadedRef = useRef(false);
    
    // Reset states when imageUrl changes and add timeout for images that never load
    useEffect(() => {
        setImageError(false);
        setImageLoaded(false);
        loadedRef.current = false;
        
        if (!imageUrl) return;
        
        // Set a timeout to handle images that never load or error (CORS issues, network problems, etc.)
        // This prevents getting stuck in "Loading..." state
        const timeoutId = setTimeout(() => {
            // Check if image has loaded using ref (avoids closure issues)
            if (!loadedRef.current) {
                console.warn('[ImageCell] Image load timeout (2s), showing placeholder:', imageUrl);
                setImageError(true);
                setImageLoaded(true); // Stop showing loading state
            }
        }, 2000); // 2 second timeout
        
        return () => clearTimeout(timeoutId);
    }, [imageUrl]);
    
    // Show placeholder if no URL
    if (!imageUrl) {
        return (
            <div style={{ 
                width: '80px', 
                height: '60px', 
                backgroundColor: '#f0f0f0', 
                borderRadius: '4px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                color: '#999', 
                fontSize: '10px', 
                textAlign: 'center', 
                padding: '5px' 
            }}>
                {t('admin.noImage', 'No Image')}
            </div>
        );
    }
    
    // Show placeholder if error occurred
    if (imageError) {
        return (
            <div style={{ 
                width: '80px', 
                height: '60px', 
                backgroundColor: '#f0f0f0', 
                borderRadius: '4px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                color: '#999', 
                fontSize: '10px', 
                textAlign: 'center', 
                padding: '5px' 
            }}>
                {t('admin.noImage', 'No Image')}
            </div>
        );
    }
    
    return (
        <div style={{ position: 'relative', width: '80px', height: '60px' }}>
            {!imageLoaded && (
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '80px',
                    height: '60px',
                    backgroundColor: '#f0f0f0',
                    borderRadius: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '8px',
                    color: '#ccc',
                    zIndex: 1
                }}>
                    Loading...
                </div>
            )}
            <img
                src={imageUrl}
                alt={alt || 'Focus area image'}
                style={{ 
                    width: '80px', 
                    height: '60px', 
                    objectFit: 'cover', 
                    borderRadius: '4px', 
                    backgroundColor: '#f0f0f0',
                    display: imageLoaded && !imageError ? 'block' : 'none',
                    position: 'relative',
                    zIndex: 2
                }}
                onLoad={() => {
                    console.log('[ImageCell] Image loaded successfully:', imageUrl);
                    loadedRef.current = true;
                    setImageLoaded(true);
                    setImageError(false);
                }}
                onError={(e) => {
                    console.error('[ImageCell] Image failed to load (onError fired):', imageUrl);
                    loadedRef.current = true; // Mark as "handled" so timeout doesn't trigger
                    // Clear loading state and set error
                    setImageLoaded(true);
                    setImageError(true);
                    // Hide the broken image
                    if (e.target) {
                        e.target.style.display = 'none';
                    }
                }}
            />
        </div>
    );
};

const FocusAreasList = () => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    const { focusAreas, loading, error, refetch } = useFocusAreas();
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [deleting, setDeleting] = useState(null);
    const [modals, setModals] = useState(() => {
        try {
            const saved = localStorage.getItem('focusareas-modal-instances');
            return saved ? JSON.parse(saved) : [];
        } catch { return []; }
    });

    // Helper to normalize status strings and provide display label
    const normalizeStatus = (s) => {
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

    // Derived filtered list (client-side)
    const filteredFocusAreas = (focusAreas || []).filter((fa) => {
        const effective = normalizeStatus(fa.status);
        const matchesStatus = statusFilter ? (effective.toLowerCase() === statusFilter.toLowerCase()) : true;
        const query = search.trim().toLowerCase();
        const nameText = formatMultilingualContent(fa.name, i18n.language).toLowerCase();
        const descText = formatMultilingualContent(fa.description || {}, i18n.language).toLowerCase();
        const matchesQuery = query ? (nameText.includes(query) || descText.includes(query)) : true;
        return matchesStatus && matchesQuery;
    });

    const handleCreate = () => {
        const id = `focusarea-modal-${Date.now()}-${Math.random().toString(36).slice(2,9)}`;
        const instance = { id, mode: 'create', minimized: false };
        setModals(prev => {
            const next = [...prev, instance];
            localStorage.setItem('focusareas-modal-instances', JSON.stringify(next));
            return next;
        });
    };

    const handleEdit = async (id) => {
        try {
            const token = localStorage.getItem('token');
            const faData = await getFocusAreaById(id, token);
            const instance = { id: `focusarea-modal-${id}-${Date.now()}`, mode: 'edit', minimized: false, focusAreaId: id, data: faData?.data || faData };
            setModals(prev => {
                const next = [...prev, instance];
                localStorage.setItem('focusareas-modal-instances', JSON.stringify(next));
                return next;
            });
        } catch (e) { console.error('Failed to load focus area for edit', e); }
    };

    const handleModalClose = (id) => {
        setModals(prev => {
            const next = prev.filter(m => m.id !== id);
            localStorage.setItem('focusareas-modal-instances', JSON.stringify(next));
            return next;
        });
    };

    const handleSaveSuccess = () => {
        showSuccessToast(editingId ? t('admin.focusAreaUpdated', 'Focus area updated successfully') : t('admin.focusAreaCreated', 'Focus area created successfully'));
        refetch();
    };

    const handleToggleStatus = async (id, currentStatus) => {
        const raw = normalizeStatus(currentStatus);
        // Toggle between 'draft' and 'active' for a simple on/off behavior
        const newStatus = raw === 'draft' ? 'active' : 'draft';
        try {
            const token = localStorage.getItem('authToken');
            await updateFocusAreaStatus(id, newStatus, token);
            showSuccessToast(t('admin.statusUpdated', 'Status updated successfully'));
            refetch();
        } catch (error) {
            showErrorToast(error.message || t('admin.failedToUpdateStatus', 'Failed to update status'));
            console.error('Status update error:', error);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm(t('admin.deleteFocusAreaConfirm', 'Are you sure you want to delete this focus area?'))) {
            return;
        }

        setDeleting(id);
        try {
            const token = localStorage.getItem('authToken');
            await deleteFocusArea(id, token);
            showSuccessToast(t('admin.focusAreaDeleted', 'Focus area deleted successfully'));
            refetch();
        } catch (error) {
            showErrorToast(error.message || t('admin.failedToDeleteFocusArea', 'Failed to delete focus area'));
            console.error('Delete error:', error);
        } finally {
            setDeleting(null);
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
            <div className="admin-focus-areas-list" style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexDirection: isRTL ? 'row-reverse' : 'row', gap: 12, flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 260 }}>
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder={t('admin.searchFocusAreas', 'Search focus areas...')}
                            style={{ flex: 1, padding: '10px 12px', border: '1px solid #dee2e6', borderRadius: 6, fontSize: 14 }}
                        />
                        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: '10px 12px', border: '1px solid #dee2e6', borderRadius: 6, fontSize: 14 }}>
                            <option value="">{t('admin.allStatuses', 'All statuses')}</option>
                            <option value="draft">{t('admin.draft', 'Draft')}</option>
                            <option value="active">{t('admin.active', 'Active')}</option>
                            <option value="published">{t('admin.published', 'Published')}</option>
                            <option value="planning">{t('admin.planning', 'Planning')}</option>
                            <option value="suspended">{t('admin.suspended', 'Suspended')}</option>
                            <option value="archived">{t('admin.archived', 'Archived')}</option>
                        </select>
                    </div>
                    <h1 style={{ fontSize: '28px', color: '#2c3e50' }}>{t('admin.focusAreas')} {t('admin.management', 'Management')}</h1>
                    <button
                        onClick={handleCreate}
                        style={{
                            padding: '10px 20px',
                            backgroundColor: '#0f68bb',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '4px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            cursor: 'pointer',
                            fontWeight: '500',
                            transition: 'background-color 0.3s',
                            flexDirection: isRTL ? 'row-reverse' : 'row',
                        }}
                        onMouseEnter={(e) => e.target.style.backgroundColor = '#0d5ba0'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = '#0f68bb'}
                    >
                        <i className="fas fa-plus"></i>
                        <span>{t('admin.createFocusArea', 'Create Focus Area')}</span>
                    </button>
                </div>

                {error && (
                    <div style={{ padding: '15px', backgroundColor: '#fee', color: '#c33', borderRadius: '4px', marginBottom: '20px', textAlign: isRTL ? 'right' : 'left' }}>
                        {t('admin.errorLoadingFocusAreas', 'Error loading focus areas')}: {error.message}
                    </div>
                )}

                <div style={{ backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.image', 'Image')}</th>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.name', 'Name')}</th>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>Slug</th>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.description', 'Description')}</th>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.status', 'Status')}</th>
                                <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600' }}>{t('admin.actions', 'Actions')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredFocusAreas && filteredFocusAreas.length > 0 ? (
                                filteredFocusAreas.map((item) => {
                                    // Handle cases where image field doesn't exist in API response
                                    const imageUrl = (item.image !== undefined && item.image !== null) 
                                        ? getImageUrlFromObject(item.image) 
                                        : null;
                                    
                                    return (
                                    <tr key={item._id} style={{ borderBottom: '1px solid #dee2e6' }}>
                                        <td style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left' }}>
                                            <ImageCell 
                                                imageUrl={imageUrl}
                                                alt={formatMultilingualContent(item.name, i18n.language)}
                                                t={t}
                                            />
                                        </td>
                                        <td style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left' }}>
                                            <div style={{ fontWeight: '500' }}>
                                                {formatMultilingualContent(item.name, i18n.language)}
                                            </div>
                                        </td>
                                        <td style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                                <code style={{ background: '#f7f7f9', padding: '2px 6px', borderRadius: 4, fontSize: 12 }}>{item.slug || '-'}</code>
                                                {item.slug && (
                                                    <button
                                                        type="button"
                                                        onClick={() => { navigator.clipboard.writeText(item.slug); }}
                                                        title={t('admin.copySlug', 'Copy slug')}
                                                        style={{ background: '#eef5fc', color: '#0f68bb', border: '1px solid #cfe3fb', padding: '2px 6px', borderRadius: 4, fontSize: 12, cursor: 'pointer' }}
                                                    >
                                                        <i className="fas fa-copy"></i>
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                        <td style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left' }}>
                                            {item.description && (() => {
                                                const desc = formatMultilingualContent(item.description, i18n.language);
                                                const truncatedDesc = desc.length > 100 ? desc.substring(0, 100) + '...' : desc;
                                                return (
                                                    <div style={{ fontSize: '12px', color: '#666', maxWidth: '300px' }}>
                                                        {truncatedDesc}
                                                    </div>
                                                );
                                            })()}
                                        </td>
                                        <td style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left' }}>
                                            {(() => {
                                                const st = normalizeStatus(item.status);
                                                let bg = '#f8d7da';
                                                let color = '#721c24';
                                                let label = t('admin.draft', 'Draft');

                                                if (st === 'active') { bg = '#d4edda'; color = '#155724'; label = t('admin.active', 'Active'); }
                                                else if (st === 'published') { bg = '#cfe9d7'; color = '#1e6f35'; label = t('admin.published', 'Published'); }
                                                else if (st === 'planning') { bg = '#d0e7ff'; color = '#0b62a8'; label = t('admin.planning', 'Planning'); }
                                                else if (st === 'suspended') { bg = '#fff3cd'; color = '#856404'; label = t('admin.suspended', 'Suspended'); }
                                                else if (st === 'archived') { bg = '#e2e3e5'; color = '#6c757d'; label = t('admin.archived', 'Archived'); }
                                                else { /* draft or other */ }

                                                return (
                                                    <button
                                                        onClick={() => handleToggleStatus(item._id, item.status)}
                                                        style={{
                                                            padding: '6px 10px',
                                                            borderRadius: '4px',
                                                            fontSize: '12px',
                                                            fontWeight: '600',
                                                            border: 'none',
                                                            cursor: 'pointer',
                                                            backgroundColor: bg,
                                                            color: color,
                                                        }}
                                                    >
                                                        {label}
                                                    </button>
                                                );
                                            })()}
                                        </td>
                                        <td style={{ padding: '12px', textAlign: 'center' }}>
                                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                                                <button
                                                    onClick={() => handleEdit(item._id)}
                                                    style={{
                                                        padding: '6px 12px',
                                                        backgroundColor: '#3498db',
                                                        color: '#fff',
                                                        border: 'none',
                                                        borderRadius: '4px',
                                                        cursor: 'pointer',
                                                        fontSize: '12px',
                                                    }}
                                                >
                                                    <i className="fas fa-edit"></i>
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(item._id)}
                                                    disabled={deleting === item._id}
                                                    style={{
                                                        padding: '6px 12px',
                                                        backgroundColor: deleting === item._id ? '#95a5a6' : '#e74c3c',
                                                        color: '#fff',
                                                        border: 'none',
                                                        borderRadius: '4px',
                                                        cursor: deleting === item._id ? 'not-allowed' : 'pointer',
                                                        fontSize: '12px',
                                                    }}
                                                >
                                                    {deleting === item._id ? (
                                                        <i className="fas fa-spinner fa-spin"></i>
                                                    ) : (
                                                        <i className="fas fa-trash"></i>
                                                    )}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="5" style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
                                        {t('admin.noFocusAreasFound', 'No focus areas found')}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Minimized tray and saved drafts */}
            {(() => {
              const minimized = modals.filter(m => m.minimized);
              const draftList = draftManager.getAllDrafts('focusAreas');
              const openIds = new Set(modals.map(m => m.id));
              const draftsNotOpen = draftList.filter(d => !openIds.has(d.modalId));
              if (minimized.length === 0 && draftsNotOpen.length === 0) return null;
              return (
                <div style={{
                  position: 'fixed', bottom: 0, left: 0, right: 0, background: '#f8f9fa',
                  borderTop: '1px solid #e3e8ef', padding: '6px 10px', display: 'flex',
                  gap: '8px', zIndex: 9999, flexWrap: 'wrap', alignItems: 'center'
                }}>
                  {/* Bulk actions */}
                  <div style={{ display: 'flex', gap: 8, marginRight: 12 }}>
                    <button
                      onClick={() => {
                        try {
                          const allDrafts = draftManager.getAllDrafts('focusAreas');
                          const unsavedIds = new Set(
                            allDrafts
                              .filter(d => !d?.data?._id)
                              .map(d => d.modalId)
                          );
                          minimized.forEach(m => { if (!draftManager.loadDraft(m.id, 'focusAreas')) unsavedIds.add(m.id); });
                          unsavedIds.forEach(id => { try { draftManager.deleteDraft(id, 'focusAreas'); } catch {} });
                          setModals(prev => {
                            const next = prev.filter(m => !unsavedIds.has(m.id));
                            localStorage.setItem('focusareas-modal-instances', JSON.stringify(next));
                            return next;
                          });
                        } catch {}
                      }}
                      title="Clear unsaved drafts"
                      style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #e3e8ef', background: '#fff', cursor: 'pointer' }}
                    >
                      <i className="fas fa-eraser" style={{ marginRight: 6 }}></i> Clear unsaved
                    </button>
                    {(minimized.length > 0) && (
                      <button
                        onClick={() => {
                          setModals(prev => {
                            const next = prev.map(x => x.minimized ? { ...x, minimized: false } : x);
                            localStorage.setItem('focusareas-modal-instances', JSON.stringify(next));
                            return next;
                          });
                        }}
                        title="Restore all"
                        style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #e3e8ef', background: '#fff', cursor: 'pointer' }}
                      >
                        <i className="fas fa-window-restore" style={{ marginRight: 6 }}></i> Restore all
                      </button>
                    )}
                    {(minimized.length > 0 || draftsNotOpen.length > 0) && (
                      <button
                        onClick={() => {
                          try { draftList.forEach(d => draftManager.deleteDraft(d.modalId, 'focusAreas')); } catch {}
                          setModals([]);
                          localStorage.setItem('focusareas-modal-instances', JSON.stringify([]));
                        }}
                        title="Clear all drafts"
                        style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #e3e8ef', background: '#fff', cursor: 'pointer', color: '#c00' }}
                      >
                        <i className="fas fa-trash" style={{ marginRight: 6 }}></i> Clear all
                      </button>
                    )}
                  </div>

                  {/* Minimized active windows */}
                  {minimized.map(m => {
                    const draft = draftManager.loadDraft(m.id, 'focusAreas');
                    const summary = draft ? draftManager.getDraftSummary(draft) : { title: m.mode === 'edit' ? 'Editing Focus Area' : 'New Focus Area' };
                    return (
                      <div key={m.id} style={{ position: 'relative', display: 'inline-flex' }}>
                        <button
                          onClick={() => {
                            setModals(prev => {
                              const next = prev.map(x => x.id === m.id ? { ...x, minimized: false } : x);
                              localStorage.setItem('focusareas-modal-instances', JSON.stringify(next));
                              return next;
                            });
                          }}
                          title="Restore draft"
                          style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #e3e8ef', background: '#fff', boxShadow: '0 1px 2px rgba(0,0,0,0.05)', cursor: 'pointer' }}
                        >
                          <i className="fas fa-window-restore" style={{ marginRight: 8 }}></i>
                          {summary.title || (m.mode === 'edit' ? 'Editing Focus Area' : 'New Focus Area')}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            try { draftManager.deleteDraft(m.id, 'focusAreas'); } catch {}
                            setModals(prev => {
                              const next = prev.filter(x => x.id !== m.id);
                              localStorage.setItem('focusareas-modal-instances', JSON.stringify(next));
                              return next;
                            });
                          }}
                          title="Delete draft"
                          style={{ marginLeft: 6, padding: '8px 10px', borderRadius: 8, border: '1px solid #e3e8ef', background: '#fff', cursor: 'pointer' }}
                        >
                          <i className="fas fa-times" style={{ color: '#c00' }}></i>
                        </button>
                      </div>
                    )
                  })}

                  {/* Saved drafts not currently open */}
                  {draftsNotOpen.map(d => {
                    const summary = draftManager.getDraftSummary(d);
                    return (
                      <div key={d.modalId} style={{ position: 'relative', display: 'inline-flex' }}>
                        <button
                          onClick={() => {
                            const instance = { id: d.modalId, mode: d.isEdit ? 'edit' : 'create', minimized: false, data: d.data };
                            setModals(prev => {
                              const next = [...prev, instance];
                              localStorage.setItem('focusareas-modal-instances', JSON.stringify(next));
                              return next;
                            });
                          }}
                          title="Open saved draft"
                          style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #e3e8ef', background: '#fff', boxShadow: '0 1px 2px rgba(0,0,0,0.05)', cursor: 'pointer' }}
                        >
                          <i className="fas fa-sticky-note" style={{ marginRight: 8 }}></i>
                          {summary.title}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            try { draftManager.deleteDraft(d.modalId, 'focusAreas'); } catch {}
                            setModals(prev => [...prev]);
                          }}
                          title="Delete draft"
                          style={{ marginLeft: 6, padding: '8px 10px', borderRadius: 8, border: '1px solid #e3e8ef', background: '#fff', cursor: 'pointer' }}
                        >
                          <i className="fas fa-times" style={{ color: '#c00' }}></i>
                        </button>
                      </div>
                    )
                  })}
                </div>
              );
            })()}

            {/* Multi-instance modals */}
            {modals.map((m) => (
              <FocusAreaFormModal
                key={m.id}
                isOpen={true}
                onClose={() => handleModalClose(m.id)}
                focusAreaData={m.data || null}
                isEdit={m.mode === 'edit'}
                minimized={m.minimized}
                modalId={m.id}
                onMinimize={() => {
                  setModals(prev => {
                    const next = prev.map(x => x.id === m.id ? { ...x, minimized: true } : x);
                    localStorage.setItem('focusareas-modal-instances', JSON.stringify(next));
                    return next;
                  });
                }}
                onRestore={() => {
                  setModals(prev => {
                    const next = prev.map(x => x.id === m.id ? { ...x, minimized: false } : x);
                    localStorage.setItem('focusareas-modal-instances', JSON.stringify(next));
                    return next;
                  });
                }}
                onSave={async (data, file) => {
                  const token = localStorage.getItem('token');
                  if (m.mode === 'edit' && m.focusAreaId) {
                    return await updateFocusArea(m.focusAreaId, data, file, token);
                  } else {
                    return await createFocusArea(data, file, token);
                  }
                }}
              />
            ))}

        </AdminLayout>
    );
};

export default FocusAreasList;


