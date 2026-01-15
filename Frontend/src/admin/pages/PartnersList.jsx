import React, { useState } from 'react';
import AdminLayout from '../layouts/AdminLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
// import AdminFormModal from '../components/AdminFormModal';
import PartnersFormModal from '../components/PartnersFormModal';
import PartnerFormContent from '../components/forms/PartnerFormContent';
import { usePartners } from '../../hooks/usePartners';
import { createPartner, updatePartner, deletePartner, getPartnerById } from '../../services/partners.service';
import { formatMultilingualContent, getImageUrlFromObject } from '../../utils/apiUtils';
import { showSuccessToast, showErrorToast } from '../../utils/errorHandler';
import { draftManager } from '../../utils/draftManager';

const PartnersList = () => {
  const { partners, loading, refetch } = usePartners();
  const [deleting, setDeleting] = useState(null);
  // Multi-instance modal state for Partners
  const [modals, setModals] = useState(() => {
    try {
      const saved = localStorage.getItem('partner-modal-instances');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const openCreate = () => {
    const id = `partner-modal-${Date.now()}-${Math.random().toString(36).slice(2,9)}`;
    const instance = { id, mode: 'create', minimized: false };
    setModals(prev => {
      const next = [...prev, instance];
      localStorage.setItem('partner-modal-instances', JSON.stringify(next));
      return next;
    });
  };
  const openEdit = async (id) => {
    try {
      const token = localStorage.getItem('authToken');
      const item = await getPartnerById(id, token);
      const instance = { id: `partner-modal-${id}-${Date.now()}`, mode: 'edit', minimized: false, partnerId: id, data: item?.data || item };
      setModals(prev => {
        const next = [...prev, instance];
        localStorage.setItem('partner-modal-instances', JSON.stringify(next));
        return next;
      });
    } catch (e) { console.error('Failed to load partner for edit', e); }
  };
  const closeModal = (id) => {
    setModals(prev => {
      const next = prev.filter(m => m.id !== id);
      localStorage.setItem('partner-modal-instances', JSON.stringify(next));
      return next;
    });
  };

  const saveItem = async (id, data, file, token, isEdit) => {
    try {
      if (isEdit && id) {
        await updatePartner(id, data, file, token);
        showSuccessToast('Partner updated successfully');
      } else {
        await createPartner(data, file, token);
        showSuccessToast('Partner created successfully');
      }
      await refetch();
    } catch (e) {
      showErrorToast(e.message || 'Failed to save partner');
      throw e;
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this partner?')) return;
    setDeleting(id);
    try {
      const token = localStorage.getItem('authToken');
      await deletePartner(id, token);
      showSuccessToast('Partner deleted');
      refetch();
    } catch (e) {
      showErrorToast(e.message || 'Failed to delete');
    } finally {
      setDeleting(null);
    }
  };

  return (
    <AdminLayout>
      <div className="admin-partners-list">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 }}>
          <h1 style={{ fontSize: 28 }}>Partners</h1>
          <button onClick={openCreate} style={{ padding: '10px 20px', background: '#0f68bb', color: '#fff', borderRadius: 6, border: 'none' }}>
            <i className="fas fa-plus" /> Add Partner
          </button>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <div style={{ background: '#fff', borderRadius: 8, boxShadow: '0 2px 4px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #e9ecef' }}>
                  <th style={{ padding: 12, textAlign: 'left' }}>Logo</th>
                  <th style={{ padding: 12, textAlign: 'left' }}>Name</th>
                  <th style={{ padding: 12, textAlign: 'left' }}>Type</th>
                  <th style={{ padding: 12, textAlign: 'left' }}>Website</th>
                  <th style={{ padding: 12, textAlign: 'left' }}>Status</th>
                  <th style={{ padding: 12, textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {partners?.length ? partners.map(item => (
                  <tr key={item._id} style={{ borderBottom: '1px solid #e9ecef' }}>
                    <td style={{ padding: 12 }}>
                      {item.logo?.url ? (
                        <img src={getImageUrlFromObject(item.logo)} alt={formatMultilingualContent(item.name)} style={{ width: 50, height: 50, objectFit: 'contain' }} />
                      ) : (
                        <div style={{ width: 50, height: 50, background: '#f1f3f5' }} />
                      )}
                    </td>
                    <td style={{ padding: 12 }}>{formatMultilingualContent(item.name)}</td>
                    <td style={{ padding: 12 }}>{item.type}</td>
                    <td style={{ padding: 12 }}>
                      {item.website ? <a href={item.website} target="_blank" rel="noreferrer">{item.website}</a> : '-'}
                    </td>
                    <td style={{ padding: 12 }}>
                      <span style={{ padding: '4px 10px', borderRadius: 12, background: item.status === 'Published' ? '#d4edda' : item.status === 'Draft' ? '#fff3cd' : '#f8d7da', color: '#333', fontSize: 12 }}>{item.status}</span>
                    </td>
                    <td style={{ padding: 12, textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', gap: 8 }}>
                        <button onClick={() => openEdit(item._id)} style={{ padding: '6px 12px', background: '#3498db', color: '#fff', border: 'none', borderRadius: 4 }}>
                          <i className="fas fa-edit" />
                        </button>
                        <button onClick={() => handleDelete(item._id)} disabled={deleting===item._id} style={{ padding: '6px 12px', background: '#e74c3c', color: '#fff', border: 'none', borderRadius: 4 }}>
                          {deleting===item._id ? <i className="fas fa-spinner fa-spin"/> : <i className="fas fa-trash"/>}
                        </button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan={6} style={{ padding: 40, textAlign: 'center', color: '#666' }}>No partners found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Multi-instance modals + tray */}
      {(() => {
        const minimized = modals.filter(m => m.minimized);
        const draftList = draftManager.getAllDrafts();
        const openIds = new Set(modals.map(m => m.id));
        const draftsNotOpen = draftList.filter(d => d.modalId?.startsWith('partner-') && !openIds.has(d.modalId));
        if (minimized.length === 0 && draftsNotOpen.length === 0) return null;
        return (
          <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#f8f9fa', borderTop: '1px solid #e3e8ef', padding: '8px 12px', display: 'flex', flexWrap: 'wrap', gap: 8, zIndex: 9999, alignItems: 'center' }}>
            {/* Clear unsaved drafts */}
            <button
              onClick={() => {
                try {
                  const all = draftManager.getAllDrafts().filter(d => d.modalId?.startsWith('partner-'));
                  const unsaved = new Set(all.filter(d => !d?.data?._id).map(d => d.modalId));
                  minimized.forEach(m => { if (!draftManager.loadDraft(m.id)) unsaved.add(m.id); });
                  unsaved.forEach(id => { try { draftManager.deleteDraft(id); } catch {} });
                  setModals(prev => {
                    const next = prev.filter(m => !unsaved.has(m.id));
                    localStorage.setItem('partner-modal-instances', JSON.stringify(next));
                    return next;
                  });
                } catch {}
              }}
              title="Clear unsaved drafts"
              style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #e3e8ef', background: '#fff', cursor: 'pointer', fontSize: 12 }}
            >
              <i className="fas fa-eraser" style={{ marginRight: 6 }}></i> Clear unsaved
            </button>
            {minimized.length > 0 && (
              <button
                onClick={() => {
                  setModals(prev => {
                    const next = prev.map(x => x.minimized ? { ...x, minimized: false } : x);
                    localStorage.setItem('partner-modal-instances', JSON.stringify(next));
                    return next;
                  });
                }}
                title="Restore all"
                style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #e3e8ef', background: '#fff', cursor: 'pointer', fontSize: 12 }}
              >
                <i className="fas fa-window-restore" style={{ marginRight: 6 }}></i> Restore all
              </button>
            )}
            {(minimized.length > 0 || draftsNotOpen.length > 0) && (
              <button
                onClick={() => {
                  try { draftList.filter(d => d.modalId?.startsWith('partner-')).forEach(d => draftManager.deleteDraft(d.modalId)); } catch {}
                  setModals([]);
                  localStorage.setItem('partner-modal-instances', JSON.stringify([]));
                }}
                title="Clear all drafts"
                style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #e3e8ef', background: '#fff', cursor: 'pointer', color: '#c00', fontSize: 12 }}
              >
                <i className="fas fa-trash" style={{ marginRight: 6 }}></i> Clear all
              </button>
            )}

            {/* Minimized active windows */}
            {minimized.map(m => {
              const draft = draftManager.loadDraft(m.id);
              const title = draft?.data?.name?.en || draft?.data?.name?.per || draft?.data?.name?.ps || (m.mode === 'edit' ? 'Editing Partner' : 'New Partner');
              return (
                <div key={m.id} style={{ position: 'relative', display: 'inline-flex' }}>
                  <button
                    onClick={() => {
                      setModals(prev => {
                        const next = prev.map(x => x.id === m.id ? { ...x, minimized: false } : x);
                        localStorage.setItem('partner-modal-instances', JSON.stringify(next));
                        return next;
                      });
                    }}
                    title="Restore draft"
                    style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #e3e8ef', background: '#fff', boxShadow: '0 1px 2px rgba(0,0,0,0.05)', cursor: 'pointer' }}
                  >
                    <i className="fas fa-window-restore" style={{ marginRight: 8 }}></i>
                    {title}
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      try { draftManager.deleteDraft(m.id); } catch {}
                      setModals(prev => {
                        const next = prev.filter(x => x.id !== m.id);
                        localStorage.setItem('partner-modal-instances', JSON.stringify(next));
                        return next;
                      });
                    }}
                    title="Delete draft"
                    style={{ marginLeft: 6, padding: '8px 10px', borderRadius: 8, border: '1px solid #e3e8ef', background: '#fff', cursor: 'pointer' }}
                  >
                    <i className="fas fa-times" style={{ color: '#c00' }}></i>
                  </button>
                </div>
              );
            })}

            {/* Saved drafts not currently open */}
            {draftsNotOpen.map(d => {
              const title = d.data?.name?.en || d.data?.name?.per || d.data?.name?.ps || 'Draft Partner';
              return (
                <div key={d.modalId} style={{ position: 'relative', display: 'inline-flex' }}>
                  <button
                    onClick={() => {
                      const instance = { id: d.modalId, mode: d.isEdit ? 'edit' : 'create', minimized: false, data: d.data };
                      setModals(prev => {
                        const filtered = prev.filter(x => x.id !== d.modalId);
                        const next = [...filtered, instance];
                        localStorage.setItem('partner-modal-instances', JSON.stringify(next));
                        return next;
                      });
                      setTimeout(() => {
                        setModals(prev => prev.map(x => x.id === d.modalId ? { ...x, minimized: false } : x));
                      }, 10);
                    }}
                    title="Open saved draft"
                    style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #e3e8ef', background: '#fff', boxShadow: '0 1px 2px rgba(0,0,0,0.05)', cursor: 'pointer' }}
                  >
                    <i className="fas fa-sticky-note" style={{ marginRight: 8 }}></i>
                    {title}
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      try { draftManager.deleteDraft(d.modalId); } catch {}
                      setModals(prev => [...prev]);
                    }}
                    title="Delete draft"
                    style={{ marginLeft: 6, padding: '8px 10px', borderRadius: 8, border: '1px solid #e3e8ef', background: '#fff', cursor: 'pointer' }}
                  >
                    <i className="fas fa-times" style={{ color: '#c00' }}></i>
                  </button>
                </div>
              );
            })}
          </div>
        );
      })()}

      {/* Render partner modals */}
      {modals.map(m => (
        <PartnersFormModal
          key={m.id}
          isOpen={true}
          onClose={() => closeModal(m.id)}
          partnerData={m.data || null}
          isEdit={m.mode === 'edit'}
          minimized={m.minimized}
          modalId={m.id}
          onMinimize={() => {
            setModals(prev => {
              const next = prev.map(x => x.id === m.id ? { ...x, minimized: true } : x);
              localStorage.setItem('partner-modal-instances', JSON.stringify(next));
              return next;
            });
          }}
          onRestore={() => {
            setModals(prev => {
              const next = prev.map(x => x.id === m.id ? { ...x, minimized: false } : x);
              localStorage.setItem('partner-modal-instances', JSON.stringify(next));
              return next;
            });
          }}
          onSave={async (data, file) => {
            const token = localStorage.getItem('authToken');
            if (m.mode === 'edit' && m.partnerId) {
              return await updatePartner(m.partnerId, data, file, token);
            } else {
              return await createPartner(data, file, token);
            }
          }}
        />
      ))}
    </AdminLayout>
  );
};

export default PartnersList;
