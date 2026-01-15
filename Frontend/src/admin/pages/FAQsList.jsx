/**
 * FAQs List Page
 * List all FAQs with CRUD operations
 */

import React, { useState } from 'react';
import { useFAQs } from '../../hooks/useFAQs';
import { deleteFAQ, getFAQById, createFAQ, updateFAQ } from '../../services/resources.service';
import { formatMultilingualContent } from '../../utils/apiUtils';
import { showSuccessToast, showErrorToast } from '../../utils/errorHandler';
import { draftManager } from '../../utils/draftManager';
import { useTranslation } from 'react-i18next';
import AdminLayout from '../layouts/AdminLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import FAQFormModal from '../components/FAQFormModal';
import FAQFormContent from '../components/forms/FAQFormContent';

const FAQsList = () => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    const [modals, setModals] = useState(() => {
      try {
        const saved = localStorage.getItem('faq-modal-instances');
        return saved ? JSON.parse(saved) : [];
      } catch { return []; }
    });
    const [filter, setFilter] = useState({ status: 'Published' });
    const { faqs, loading, error, refetch } = useFAQs(filter);
    const [deleting, setDeleting] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const handleCreate = () => {
        const id = `faq-modal-${Date.now()}-${Math.random().toString(36).slice(2,9)}`;
        const instance = { id, mode: 'create', minimized: false };
        setModals(prev => {
            const next = [...prev, instance];
            localStorage.setItem('faq-modal-instances', JSON.stringify(next));
            return next;
        });
    };

    const handleEdit = async (id) => {
        try {
            const token = localStorage.getItem('authToken');
            const item = await getFAQById(id, token);
            const instance = { id: `faq-modal-${id}-${Date.now()}`, mode: 'edit', minimized: false, faqId: id, data: item?.data || item };
            setModals(prev => {
                const next = [...prev, instance];
                localStorage.setItem('faq-modal-instances', JSON.stringify(next));
                return next;
            });
        } catch (e) { console.error('Failed to load FAQ for edit', e); }
    };

    const handleModalClose = () => {
        setModalOpen(false);
        setEditingId(null);
    };

    const handleSaveSuccess = () => {
        showSuccessToast(editingId ? t('admin.faqUpdated', 'FAQ updated successfully') : t('admin.faqCreated', 'FAQ created successfully'));
        refetch();
    };

    const handleDelete = async (id) => {
        if (!window.confirm(t('admin.deleteFAQConfirm', 'Are you sure you want to delete this FAQ?'))) {
            return;
        }

        setDeleting(id);
        try {
            const token = localStorage.getItem('authToken');
            await deleteFAQ(id, token);
            showSuccessToast(t('admin.faqDeleted', 'FAQ deleted successfully'));
            refetch();
        } catch (error) {
            showErrorToast(error.message || t('admin.failedToDeleteFAQ', 'Failed to delete FAQ'));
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
            <div className="admin-faqs-list" style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                    <h1 style={{ fontSize: '28px', color: '#2c3e50' }}>{t('admin.faqs')} {t('admin.management', 'Management')}</h1>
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
                        <span>{t('admin.createFAQ', 'Create FAQ')}</span>
                    </button>
                </div>

                <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'center', flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                    <select
                        value={filter.status || 'all'}
                        onChange={(e) => setFilter({ ...filter, status: e.target.value === 'all' ? '' : e.target.value })}
                        style={{ padding: '8px 12px', borderRadius: '4px', border: '1px solid #ddd', textAlign: isRTL ? 'right' : 'left' }}
                    >
                        <option value="all">{t('admin.allStatus', 'All Status')}</option>
                        <option value="Published">{t('admin.published', 'Published')}</option>
                        <option value="Draft">{t('admin.draft', 'Draft')}</option>
                    </select>
                </div>

                {error && (
                    <div style={{ padding: '15px', backgroundColor: '#fee', color: '#c33', borderRadius: '4px', marginBottom: '20px', textAlign: isRTL ? 'right' : 'left' }}>
                        {t('admin.errorLoadingFAQs', 'Error loading FAQs')}: {error.message}
                    </div>
                )}

                <div style={{ backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.question', 'Question')}</th>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.answer', 'Answer')}</th>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.category', 'Category')}</th>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.status', 'Status')}</th>
                                <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600' }}>{t('admin.actions', 'Actions')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {faqs && faqs.length > 0 ? (
                                faqs.map((item) => (
                                    <tr key={item._id} style={{ borderBottom: '1px solid #dee2e6' }}>
                                        <td style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left' }}>
                                            <div style={{ fontWeight: '500' }}>
                                                {formatMultilingualContent(item.question, i18n.language)}
                                            </div>
                                        </td>
                                        <td style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left' }}>
                                            <div style={{ fontSize: '12px', color: '#666', maxWidth: '300px' }}>
                                                {formatMultilingualContent(item.answer, i18n.language).substring(0, 100)}...
                                            </div>
                                        </td>
                                        <td style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left' }}>
                                            {item.category}
                                        </td>
                                        <td style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left' }}>
                                            <span style={{
                                                padding: '4px 8px',
                                                borderRadius: '4px',
                                                fontSize: '12px',
                                                fontWeight: '500',
                                                backgroundColor: item.status === 'Published' ? '#d4edda' : '#fff3cd',
                                                color: item.status === 'Published' ? '#155724' : '#856404',
                                            }}>
                                                {t(`admin.${item.status.toLowerCase()}`, item.status)}
                                            </span>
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
                                        {t('admin.noFAQsFound', 'No FAQs found')}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Draft tray and multi-instance FAQ modals */}
            {(() => {
                const minimized = modals.filter(m => m.minimized);
                const draftList = draftManager.getAllDrafts().filter(d => d.modalId?.startsWith('faq-'));
                const openIds = new Set(modals.map(m => m.id));
                const draftsNotOpen = draftList.filter(d => !openIds.has(d.modalId));
                if (minimized.length === 0 && draftsNotOpen.length === 0) return null;
                return (
                    <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#f8f9fa', borderTop: '1px solid #e3e8ef', padding: '8px 12px', display: 'flex', flexWrap: 'wrap', gap: 8, zIndex: 9999, alignItems: 'center' }}>
                        <button
                            onClick={() => {
                                try {
                                    const all = draftList;
                                    const unsaved = new Set(all.filter(d => !d?.data?._id).map(d => d.modalId));
                                    minimized.forEach(m => { if (!draftManager.loadDraft(m.id)) unsaved.add(m.id); });
                                    unsaved.forEach(id => { try { draftManager.deleteDraft(id); } catch {} });
                                    setModals(prev => {
                                        const next = prev.filter(m => !unsaved.has(m.id));
                                        localStorage.setItem('faq-modal-instances', JSON.stringify(next));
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
                                        localStorage.setItem('faq-modal-instances', JSON.stringify(next));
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
                                    try { draftList.forEach(d => draftManager.deleteDraft(d.modalId)); } catch {}
                                    setModals([]);
                                    localStorage.setItem('faq-modal-instances', JSON.stringify([]));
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
                            const title = draft?.data?.question?.en || draft?.data?.question?.per || draft?.data?.question?.ps || (m.mode === 'edit' ? 'Editing FAQ' : 'New FAQ');
                            return (
                                <div key={m.id} style={{ position: 'relative', display: 'inline-flex' }}>
                                    <button
                                        onClick={() => {
                                            setModals(prev => {
                                                const next = prev.map(x => x.id === m.id ? { ...x, minimized: false } : x);
                                                localStorage.setItem('faq-modal-instances', JSON.stringify(next));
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
                                                localStorage.setItem('faq-modal-instances', JSON.stringify(next));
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
                            const title = d.data?.question?.en || d.data?.question?.per || d.data?.question?.ps || 'Draft FAQ';
                            return (
                                <div key={d.modalId} style={{ position: 'relative', display: 'inline-flex' }}>
                                    <button
                                        onClick={() => {
                                            const instance = { id: d.modalId, mode: d.isEdit ? 'edit' : 'create', minimized: false, data: d.data };
                                            setModals(prev => {
                                                const filtered = prev.filter(x => x.id !== d.modalId);
                                                const next = [...filtered, instance];
                                                localStorage.setItem('faq-modal-instances', JSON.stringify(next));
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

            {/* Render FAQ modals */}
            {modals.map(m => (
                <FAQFormModal
                    key={m.id}
                    isOpen={true}
                    onClose={() => setModals(prev => { const next = prev.filter(x => x.id !== m.id); localStorage.setItem('faq-modal-instances', JSON.stringify(next)); return next; })}
                    faqData={m.data || null}
                    isEdit={m.mode === 'edit'}
                    minimized={m.minimized}
                    modalId={m.id}
                    onMinimize={() => {
                        setModals(prev => {
                            const next = prev.map(x => x.id === m.id ? { ...x, minimized: true } : x);
                            localStorage.setItem('faq-modal-instances', JSON.stringify(next));
                            return next;
                        });
                    }}
                    onRestore={() => {
                        setModals(prev => {
                            const next = prev.map(x => x.id === m.id ? { ...x, minimized: false } : x);
                            localStorage.setItem('faq-modal-instances', JSON.stringify(next));
                            return next;
                        });
                    }}
                    onSave={async (data) => {
                        const token = localStorage.getItem('authToken');
                        if (m.mode === 'edit' && m.faqId) {
                            return await updateFAQ(m.faqId, data, token);
                        } else {
                            return await createFAQ(data, token);
                        }
                    }}
                />
            ))}
        </AdminLayout>
    );
};

export default FAQsList;

