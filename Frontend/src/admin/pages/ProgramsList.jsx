/**
 * Programs List Page
 * List all programs with CRUD operations
 */

import React, { useState } from 'react';
import { usePrograms } from '../../hooks/usePrograms';
import { deleteProgram, getProgramById, createProgram, updateProgram } from '../../services/programs.service';
import { formatMultilingualContent, getImageUrlFromObject, formatDate } from '../../utils/apiUtils';
import { showSuccessToast, showErrorToast } from '../../utils/errorHandler';
import { useTranslation } from 'react-i18next';
import AdminLayout from '../layouts/AdminLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ProgramFormModal from '../components/ProgramFormModal';
import { draftManager } from '../../utils/draftManager';

const ProgramsList = () => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    const { programs, loading, refetch } = usePrograms();
    // Normalize status helper to map backend values to consistent display values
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
    const [deleting, setDeleting] = useState(null);
    const [modals, setModals] = useState(() => {
        try {
            const saved = localStorage.getItem('programs-modal-instances');
            return saved ? JSON.parse(saved) : [];
        } catch { return []; }
    });

    const handleCreate = () => {
        const id = `program-modal-${Date.now()}-${Math.random().toString(36).slice(2,9)}`;
        const instance = { id, mode: 'create', minimized: false };
        setModals(prev => {
            const next = [...prev, instance];
            localStorage.setItem('programs-modal-instances', JSON.stringify(next));
            return next;
        });
    };

    const handleEdit = async (id) => {
        try {
            const token = localStorage.getItem('token');
            const programData = await getProgramById(id, token);
            const instance = { id: `program-modal-${id}-${Date.now()}`, mode: 'edit', minimized: false, programId: id, data: programData?.data || programData };
            setModals(prev => {
                const next = [...prev, instance];
                localStorage.setItem('programs-modal-instances', JSON.stringify(next));
                return next;
            });
        } catch (e) { console.error('Failed to load program for edit', e); }
    };

    const handleModalClose = (id) => {
        setModals(prev => {
            const next = prev.filter(m => m.id !== id);
            localStorage.setItem('programs-modal-instances', JSON.stringify(next));
            return next;
        });
    };

    const handleSaveSuccess = (isEditMode = false) => {
        showSuccessToast(isEditMode ? t('admin.programUpdated', 'Program updated successfully') : t('admin.programCreated', 'Program created successfully'));
        refetch();
    };

    const handleDelete = async (id) => {
        if (!window.confirm(t('admin.deleteProgramConfirm', 'Are you sure you want to delete this program?'))) {
            return;
        }

        setDeleting(id);
        try {
            const token = localStorage.getItem('authToken');
            await deleteProgram(id, token);
            showSuccessToast(t('admin.programDeleted', 'Program deleted successfully'));
            refetch();
        } catch (error) {
            showErrorToast(error.message || t('admin.failedToDeleteProgram', 'Failed to delete program'));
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
            <div className="admin-programs-list" style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                    <h1 style={{ fontSize: '28px', color: '#2c3e50' }}>{t('admin.programs')} {t('admin.management', 'Management')}</h1>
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
                        <span>{t('admin.createProgram', 'Create Program')}</span>
                    </button>
                </div>

                <div style={{ backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.image', 'Image')}</th>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.name', 'Name')}</th>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.description', 'Description')}</th>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.startDate', 'Start Date')}</th>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.status', 'Status')}</th>
                                <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600' }}>{t('admin.actions', 'Actions')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {programs && programs.length > 0 ? (
                                programs.map((item) => (
                                    <tr key={item._id} style={{ borderBottom: '1px solid #dee2e6' }}>
                                        <td style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left' }}>
                                            {item.heroImage || item.image ? (
                                                <img
                                                    src={getImageUrlFromObject(item.heroImage || item.image)}
                                                    alt={formatMultilingualContent(item.name, i18n.language)}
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
                                            )}
                                        </td>
                                        <td style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left' }}>
                                            <div style={{ fontWeight: '500' }}>
                                                {formatMultilingualContent(item.name, i18n.language)}
                                            </div>
                                        </td>
                                        <td style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left' }}>
                                            {item.description && (
                                                <div style={{ fontSize: '12px', color: '#666', maxWidth: '300px' }}>
                                                    {formatMultilingualContent(item.description, i18n.language).substring(0, 100)}...
                                                </div>
                                            )}
                                        </td>
                                        <td style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left' }}>
                                            {formatDate(item.startDate)}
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

                                                return (
                                                    <span style={{
                                                        padding: '6px 10px',
                                                        borderRadius: '4px',
                                                        fontSize: '12px',
                                                        fontWeight: '600',
                                                        backgroundColor: bg,
                                                        color: color,
                                                        display: 'inline-block'
                                                    }}>
                                                        {label}
                                                    </span>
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
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
                                        {t('admin.noProgramsFound', 'No programs found')}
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
              const draftList = draftManager.getAllDrafts('programs');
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
                    {/* Clear unsaved drafts (no _id or missing draft) */}
                    <button
                      onClick={() => {
                        try {
                          const allDrafts = draftManager.getAllDrafts();
                          const unsavedIds = new Set(
                            allDrafts
                              .filter(d => !d?.data?._id)
                              .map(d => d.modalId)
                          );
                          minimized.forEach(m => { if (!draftManager.loadDraft(m.id, 'programs')) unsavedIds.add(m.id); });
                          unsavedIds.forEach(id => { try { draftManager.deleteDraft(id, 'programs'); } catch {} });
                          setModals(prev => {
                            const next = prev.filter(m => !unsavedIds.has(m.id));
                            localStorage.setItem('programs-modal-instances', JSON.stringify(next));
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
                            localStorage.setItem('programs-modal-instances', JSON.stringify(next));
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
                          try { draftList.forEach(d => draftManager.deleteDraft(d.modalId, 'programs')); } catch {}
                          setModals([]);
                          localStorage.setItem('programs-modal-instances', JSON.stringify([]));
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
                    const draft = draftManager.loadDraft(m.id, 'programs');
                    const summary = draft ? draftManager.getDraftSummary(draft) : { title: m.mode === 'edit' ? 'Editing Program' : 'New Program' };
                    return (
                      <div key={m.id} style={{ position: 'relative', display: 'inline-flex' }}>
                        <button
                          onClick={() => {
                            setModals(prev => {
                              const next = prev.map(x => x.id === m.id ? { ...x, minimized: false } : x);
                              localStorage.setItem('programs-modal-instances', JSON.stringify(next));
                              return next;
                            });
                          }}
                          title="Restore draft"
                          style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #e3e8ef', background: '#fff', boxShadow: '0 1px 2px rgba(0,0,0,0.05)', cursor: 'pointer' }}
                        >
                          <i className="fas fa-window-restore" style={{ marginRight: 8 }}></i>
                          {summary.title || (m.mode === 'edit' ? 'Editing Program' : 'New Program')}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            try { draftManager.deleteDraft(m.id, 'programs'); } catch {}
                            setModals(prev => {
                              const next = prev.filter(x => x.id !== m.id);
                              localStorage.setItem('programs-modal-instances', JSON.stringify(next));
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
                              localStorage.setItem('programs-modal-instances', JSON.stringify(next));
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
                            try { draftManager.deleteDraft(d.modalId, 'programs'); } catch {}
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
              <ProgramFormModal
                key={m.id}
                isOpen={true}
                onClose={() => handleModalClose(m.id)}
                programData={m.data || null}
                isEdit={m.mode === 'edit'}
                minimized={m.minimized}
                modalId={m.id}
                onMinimize={() => {
                  setModals(prev => {
                    const next = prev.map(x => x.id === m.id ? { ...x, minimized: true } : x);
                    localStorage.setItem('programs-modal-instances', JSON.stringify(next));
                    return next;
                  });
                }}
                onRestore={() => {
                  setModals(prev => {
                    const next = prev.map(x => x.id === m.id ? { ...x, minimized: false } : x);
                    localStorage.setItem('programs-modal-instances', JSON.stringify(next));
                    return next;
                  });
                }}
                onSave={async (data, file) => {
                  const token = localStorage.getItem('token');
                  if (m.mode === 'edit' && m.programId) {
                    return await updateProgram(m.programId, data, file, token);
                  } else {
                    return await createProgram(data, file, token);
                  }
                }}
              />
            ))}
        </AdminLayout>
    );
};

export default ProgramsList;

