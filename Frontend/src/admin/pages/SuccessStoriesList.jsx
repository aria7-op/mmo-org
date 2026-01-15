/**
 * Success Stories List Page
 * List all success stories with CRUD operations
 */

import React, { useState } from 'react';
import { useSuccessStories } from '../../hooks/useSuccessStories';
import { deleteSuccessStory, getSuccessStoryById, createSuccessStory, updateSuccessStory } from '../../services/resources.service';
import { formatMultilingualContent, getImageUrlFromObject, formatDate } from '../../utils/apiUtils';
import { showSuccessToast, showErrorToast } from '../../utils/errorHandler';
import { useTranslation } from 'react-i18next';
import AdminLayout from '../layouts/AdminLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import SuccessStoryFormModal from '../components/SuccessStoryFormModal';
import { draftManager } from '../../utils/draftManager';

const SuccessStoriesList = () => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    const [filter, setFilter] = useState({ status: 'Published', page: 1, limit: 20 });
    const { successStories, pagination, loading, error, refetch } = useSuccessStories(filter);
    const [deleting, setDeleting] = useState(null);
    const [modals, setModals] = useState(() => {
        try {
            const saved = localStorage.getItem('successstories-modal-instances');
            return saved ? JSON.parse(saved) : [];
        } catch { return []; }
    });

    const handleCreate = () => {
        const id = `success-modal-${Date.now()}-${Math.random().toString(36).slice(2,9)}`;
        const instance = { id, mode: 'create', minimized: false };
        setModals(prev => {
            const next = [...prev, instance];
            localStorage.setItem('successstories-modal-instances', JSON.stringify(next));
            return next;
        });
    };

    const handleEdit = async (id) => {
        try {
            const token = localStorage.getItem('token');
            const ssData = await getSuccessStoryById(id, token);
            const instance = { id: `success-modal-${id}-${Date.now()}`, mode: 'edit', minimized: false, successId: id, data: ssData?.data || ssData };
            setModals(prev => {
                const next = [...prev, instance];
                localStorage.setItem('successstories-modal-instances', JSON.stringify(next));
                return next;
            });
        } catch (e) { console.error('Failed to load success story for edit', e); }
    };

    const handleModalClose = (id) => {
        setModals(prev => {
            const next = prev.filter(m => m.id !== id);
            localStorage.setItem('successstories-modal-instances', JSON.stringify(next));
            return next;
        });
    };

    const handleSaveSuccess = () => {
        showSuccessToast(editingId ? t('admin.successStoryUpdated', 'Success story updated successfully') : t('admin.successStoryCreated', 'Success story created successfully'));
        refetch();
    };

    const handleDelete = async (id) => {
        if (!window.confirm(t('admin.deleteSuccessStoryConfirm', 'Are you sure you want to delete this success story?'))) {
            return;
        }

        setDeleting(id);
        try {
            const token = localStorage.getItem('authToken');
            await deleteSuccessStory(id, token);
            showSuccessToast(t('admin.successStoryDeleted', 'Success story deleted successfully'));
            refetch();
        } catch (error) {
            showErrorToast(error.message || t('admin.failedToDeleteSuccessStory', 'Failed to delete success story'));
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
            <div className="admin-success-stories-list" style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                    <h1 style={{ fontSize: '28px', color: '#2c3e50' }}>{t('admin.successStories')} {t('admin.management', 'Management')}</h1>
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
                        <span>{t('admin.createSuccessStory', 'Create Success Story')}</span>
                    </button>
                </div>

                <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'center', flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                    <select
                        value={filter.status || 'all'}
                        onChange={(e) => setFilter({ ...filter, status: e.target.value === 'all' ? '' : e.target.value, page: 1 })}
                        style={{ padding: '8px 12px', borderRadius: '4px', border: '1px solid #ddd', textAlign: isRTL ? 'right' : 'left' }}
                    >
                        <option value="all">{t('admin.allStatus', 'All Status')}</option>
                        <option value="Published">{t('admin.published', 'Published')}</option>
                        <option value="Draft">{t('admin.draft', 'Draft')}</option>
                        <option value="Archived">{t('admin.archived', 'Archived')}</option>
                    </select>
                </div>

                {error && (
                    <div style={{ padding: '15px', backgroundColor: '#fee', color: '#c33', borderRadius: '4px', marginBottom: '20px', textAlign: isRTL ? 'right' : 'left' }}>
                        {t('admin.errorLoadingSuccessStories', 'Error loading success stories')}: {error.message}
                    </div>
                )}

                <div style={{ backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.image', 'Image')}</th>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.title', 'Title')}</th>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.status', 'Status')}</th>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.created', 'Created')}</th>
                                <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600' }}>{t('admin.actions', 'Actions')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {successStories && successStories.length > 0 ? (
                                successStories.map((item) => (
                                    <tr key={item._id} style={{ borderBottom: '1px solid #dee2e6' }}>
                                        <td style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left' }}>
                                            {(() => {
                                                // Get image - check images array first, then image object, then imageUrl (for backward compatibility)
                                                let imageObject = null;
                                                
                                                if (item.images && Array.isArray(item.images) && item.images.length > 0) {
                                                    // Use first image from images array
                                                    imageObject = item.images[0];
                                                } else if (item.image) {
                                                    // Fallback to single image object
                                                    imageObject = item.image;
                                                } else if (item.imageUrl) {
                                                    // Fallback to imageUrl string
                                                    imageObject = item.imageUrl;
                                                }
                                                
                                                const imageUrl = imageObject ? getImageUrlFromObject(imageObject) : null;
                                                
                                                return imageUrl ? (
                                                    <img
                                                        src={imageUrl}
                                                        alt={formatMultilingualContent(item.title, i18n.language)}
                                                        style={{ width: '80px', height: '60px', objectFit: 'cover', borderRadius: '4px', backgroundColor: '#f0f0f0' }}
                                                        loading="lazy"
                                                        onError={(e) => {
                                                            e.target.style.display = 'none';
                                                            if (!e.target.nextElementSibling || e.target.nextElementSibling.className !== 'image-placeholder') {
                                                                const placeholder = document.createElement('div');
                                                                placeholder.className = 'image-placeholder';
                                                                placeholder.style.cssText = 'width: 80px; height: 60px; background-color: #f0f0f0; border-radius: 4px; display: flex; align-items: center; justify-content: center; color: #999; font-size: 10px;';
                                                                placeholder.textContent = t('admin.noImage', 'No Image');
                                                                e.target.parentNode.insertBefore(placeholder, e.target.nextSibling);
                                                            }
                                                        }}
                                                    />
                                                ) : (
                                                    <div style={{ width: '80px', height: '60px', backgroundColor: '#f0f0f0', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999', fontSize: '10px' }}>
                                                        {t('admin.noImage', 'No Image')}
                                                    </div>
                                                );
                                            })()}
                                        </td>
                                        <td style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left' }}>
                                            <div style={{ fontWeight: '500', marginBottom: '5px' }}>
                                                {formatMultilingualContent(item.title, i18n.language)}
                                            </div>
                                            {(item.story || item.content) && (
                                                <div style={{ fontSize: '12px', color: '#666' }}>
                                                    {formatMultilingualContent(item.story || item.content, i18n.language).substring(0, 80)}...
                                                </div>
                                            )}
                                        </td>
                                        <td style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left' }}>
                                            {(() => {
                                                // Determine status: use item.status if available, otherwise infer from filter
                                                // If filtering by Published and status is missing, assume Published
                                                // If filtering by Draft and status is missing, assume Draft
                                                // Otherwise default to Draft
                                                let status = item.status;
                                                if (!status) {
                                                    // If filtering by a specific status and item doesn't have status field,
                                                    // assume it matches the filter (backend should have filtered correctly)
                                                    if (filter.status === 'Published') {
                                                        status = 'Published';
                                                    } else if (filter.status === 'Draft') {
                                                        status = 'Draft';
                                                    } else {
                                                        // No filter or "all" - default to Draft
                                                        status = 'Draft';
                                                    }
                                                }
                                                
                                                const isPublished = status === 'Published';
                                                const isDraft = status === 'Draft';
                                                
                                                return (
                                                    <span style={{
                                                        padding: '4px 8px',
                                                        borderRadius: '4px',
                                                        fontSize: '12px',
                                                        fontWeight: '500',
                                                        backgroundColor: isPublished ? '#d4edda' : isDraft ? '#fff3cd' : '#f8d7da',
                                                        color: isPublished ? '#155724' : isDraft ? '#856404' : '#721c24',
                                                    }}>
                                                        {t(`admin.${status.toLowerCase()}`, status)}
                                                    </span>
                                                );
                                            })()}
                                        </td>
                                        <td style={{ padding: '12px', fontSize: '14px', color: '#666', textAlign: isRTL ? 'right' : 'left' }}>
                                            {formatDate(item.createdAt)}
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
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
                                        {t('admin.noSuccessStoriesFound', 'No success stories found')}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {pagination && pagination.pages > 1 && (
                    <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'center', gap: '10px', flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                        <button
                            onClick={() => setFilter({ ...filter, page: filter.page - 1 })}
                            disabled={filter.page <= 1}
                            style={{
                                padding: '8px 16px',
                                backgroundColor: filter.page <= 1 ? '#ddd' : '#0f68bb',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: filter.page <= 1 ? 'not-allowed' : 'pointer',
                            }}
                        >
                            {t('admin.previous', 'Previous')}
                        </button>
                        <span style={{ padding: '8px 16px', display: 'flex', alignItems: 'center' }}>
                            {t('admin.page', 'Page')} {pagination.current} {t('admin.of', 'of')} {pagination.pages}
                        </span>
                        <button
                            onClick={() => setFilter({ ...filter, page: filter.page + 1 })}
                            disabled={filter.page >= pagination.pages}
                            style={{
                                padding: '8px 16px',
                                backgroundColor: filter.page >= pagination.pages ? '#ddd' : '#0f68bb',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: filter.page >= pagination.pages ? 'not-allowed' : 'pointer',
                            }}
                        >
                            {t('admin.next', 'Next')}
                        </button>
                    </div>
                )}
            </div>

            {/* Minimized tray and saved drafts */}
            {(() => {
              const minimized = modals.filter(m => m.minimized);
              const draftList = draftManager.getAllDrafts('successStories');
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
                          const allDrafts = draftManager.getAllDrafts('successStories');
                          const unsavedIds = new Set(
                            allDrafts
                              .filter(d => !d?.data?._id)
                              .map(d => d.modalId)
                          );
                          minimized.forEach(m => { if (!draftManager.loadDraft(m.id, 'successStories')) unsavedIds.add(m.id); });
                          unsavedIds.forEach(id => { try { draftManager.deleteDraft(id, 'successStories'); } catch {} });
                          setModals(prev => {
                            const next = prev.filter(m => !unsavedIds.has(m.id));
                            localStorage.setItem('successstories-modal-instances', JSON.stringify(next));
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
                            localStorage.setItem('successstories-modal-instances', JSON.stringify(next));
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
                          try { draftList.forEach(d => draftManager.deleteDraft(d.modalId, 'successStories')); } catch {}
                          setModals([]);
                          localStorage.setItem('successstories-modal-instances', JSON.stringify([]));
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
                    const draft = draftManager.loadDraft(m.id, 'successStories');
                    const summary = draft ? draftManager.getDraftSummary(draft) : { title: m.mode === 'edit' ? 'Editing Success Story' : 'New Success Story' };
                    return (
                      <div key={m.id} style={{ position: 'relative', display: 'inline-flex' }}>
                        <button
                          onClick={() => {
                            setModals(prev => {
                              const next = prev.map(x => x.id === m.id ? { ...x, minimized: false } : x);
                              localStorage.setItem('successstories-modal-instances', JSON.stringify(next));
                              return next;
                            });
                          }}
                          title="Restore draft"
                          style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #e3e8ef', background: '#fff', boxShadow: '0 1px 2px rgba(0,0,0,0.05)', cursor: 'pointer' }}
                        >
                          <i className="fas fa-window-restore" style={{ marginRight: 8 }}></i>
                          {summary.title || (m.mode === 'edit' ? 'Editing Success Story' : 'New Success Story')}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            try { draftManager.deleteDraft(m.id, 'successStories'); } catch {}
                            setModals(prev => {
                              const next = prev.filter(x => x.id !== m.id);
                              localStorage.setItem('successstories-modal-instances', JSON.stringify(next));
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
                              localStorage.setItem('successstories-modal-instances', JSON.stringify(next));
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
                            try { draftManager.deleteDraft(d.modalId, 'successStories'); } catch {}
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
              <SuccessStoryFormModal
                key={m.id}
                isOpen={true}
                onClose={() => handleModalClose(m.id)}
                successStoryData={m.data || null}
                isEdit={m.mode === 'edit'}
                minimized={m.minimized}
                modalId={m.id}
                onMinimize={() => {
                  setModals(prev => {
                    const next = prev.map(x => x.id === m.id ? { ...x, minimized: true } : x);
                    localStorage.setItem('successstories-modal-instances', JSON.stringify(next));
                    return next;
                  });
                }}
                onRestore={() => {
                  setModals(prev => {
                    const next = prev.map(x => x.id === m.id ? { ...x, minimized: false } : x);
                    localStorage.setItem('successstories-modal-instances', JSON.stringify(next));
                    return next;
                  });
                }}
                onSave={async (data, file) => {
                  const token = localStorage.getItem('token');
                  if (m.mode === 'edit' && m.successId) {
                    return await updateSuccessStory(m.successId, data, file, token);
                  } else {
                    return await createSuccessStory(data, file, token);
                  }
                }}
              />
            ))}

        </AdminLayout>
    );
};

export default SuccessStoriesList;

