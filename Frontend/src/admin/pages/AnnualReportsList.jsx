/**
 * Annual Reports List Page
 * List all annual reports with CRUD operations
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useAnnualReports } from '../../hooks/useAnnualReports';
import { deleteAnnualReport, getAnnualReportById, createAnnualReport, updateAnnualReport } from '../../services/resources.service';
import { formatMultilingualContent, getImageUrlFromObject } from '../../utils/apiUtils';
import { showSuccessToast, showErrorToast } from '../../utils/errorHandler';
import { useTranslation } from 'react-i18next';
import AdminLayout from '../layouts/AdminLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AnnualReportFormModal from '../components/AnnualReportFormModal';
import AnnualReportFormContent from '../components/forms/AnnualReportFormContent';
import { draftManager } from '../../utils/draftManager';

const AnnualReportsList = () => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    const { annualReports, loading, error, refetch } = useAnnualReports();
    const [deleting, setDeleting] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [editingData, setEditingData] = useState(null);
    
    // Multi-instance modal management like Events
    const [modals, setModals] = useState(() => {
        try {
            const saved = localStorage.getItem('annualreport-modal-instances');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    const handleCreate = () => {
        const modalId = `annualreport-new-${Date.now()}`;
        const newModal = { id: modalId, mode: 'create', minimized: false };
        setModals(prev => {
            const next = [...prev, newModal];
            localStorage.setItem('annualreport-modal-instances', JSON.stringify(next));
            return next;
        });
    };

    const handleEdit = async (id) => {
        const modalId = `annualreport-edit-${id}`;
        const existing = modals.find(m => m.id === modalId);
        if (existing) {
            setModals(prev => prev.map(m => m.id === modalId ? { ...m, minimized: false } : m));
        } else {
            const newModal = { id: modalId, mode: 'edit', itemId: id, minimized: false };
            setModals(prev => {
                const next = [...prev, newModal];
                localStorage.setItem('annualreport-modal-instances', JSON.stringify(next));
                return next;
            });
        }
    };

    const handleModalClose = (modalId) => {
        setModals(prev => {
            const next = prev.filter(m => m.id !== modalId);
            localStorage.setItem('annualreport-modal-instances', JSON.stringify(next));
            return next;
        });
    };

    const handleMinimize = (modalId) => {
        setModals(prev => {
            const next = prev.map(m => m.id === modalId ? { ...m, minimized: true } : m);
            localStorage.setItem('annualreport-modal-instances', JSON.stringify(next));
            return next;
        });
    };

    const handleSaveSuccess = () => {
        showSuccessToast(editingId ? t('admin.annualReportUpdated', 'Annual report updated successfully') : t('admin.annualReportCreated', 'Annual report created successfully'));
        refetch();
    };

    const handleDelete = async (id) => {
        if (!window.confirm(t('admin.deleteAnnualReportConfirm', 'Are you sure you want to delete this annual report?'))) {
            return;
        }

        setDeleting(id);
        try {
            const token = localStorage.getItem('authToken');
            await deleteAnnualReport(id, token);
            showSuccessToast(t('admin.annualReportDeleted', 'Annual report deleted successfully'));
            refetch();
        } catch (error) {
            showErrorToast(error.message || t('admin.failedToDeleteAnnualReport', 'Failed to delete annual report'));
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
            <div className="admin-annual-reports-list" style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                    <h1 style={{ fontSize: '28px', color: '#2c3e50' }}>{t('admin.annualReports')} {t('admin.management', 'Management')}</h1>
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
                        <span>{t('admin.createAnnualReport', 'Create Annual Report')}</span>
                    </button>
                </div>

                {error && (
                    <div style={{ padding: '15px', backgroundColor: '#fee', color: '#c33', borderRadius: '4px', marginBottom: '20px', textAlign: isRTL ? 'right' : 'left' }}>
                        {t('admin.errorLoadingAnnualReports', 'Error loading annual reports')}: {error.message}
                    </div>
                )}

                <div style={{ backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.year', 'Year')}</th>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.title', 'Title')}</th>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.description', 'Description')}</th>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.document', 'Document')}</th>
                               {/* <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.coverImage', 'Cover Image')}</th> */}
                                <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600' }}>{t('admin.actions', 'Actions')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {annualReports && annualReports.length > 0 ? (
                                annualReports.map((item) => (
                                    <tr key={item._id} style={{ borderBottom: '1px solid #dee2e6' }}>
                                        <td style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600', fontSize: '16px' }}>
                                            {item.year}
                                        </td>
                                        <td style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left' }}>
                                            <div style={{ fontWeight: '500' }}>
                                                {formatMultilingualContent(item.title, i18n.language)}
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
                                           {item.document?.url ? (
                                               <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                   <i className="fas fa-file-pdf" style={{ color: '#e74c3c' }}></i>
                                                   <a href={item.document.url} target="_blank" rel="noopener noreferrer">
                                                       {item.document.filename || 'Document.pdf'}
                                                   </a>
                                               </div>
                                           ) : (
                                               <span style={{ color: '#999' }}>{t('admin.noDocument','No Document')}</span>
                                           )}
                                        </td>
                                        {/* Cover image column temporarily hidden */}
                                        {/* <td style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left' }}>
                                            {item.coverImage ? (
                                                <img
                                                    src={getImageUrlFromObject(item.coverImage)}
                                                    alt={formatMultilingualContent(item.title, i18n.language)}
                                                    style={{ width: '80px', height: '60px', objectFit: 'cover', borderRadius: '4px', backgroundColor: '#f0f0f0' }}
                                                    loading="lazy"
                                                    onError={(e) => {
                                                        e.target.style.display = 'none';
                                                        if (!e.target.nextElementSibling || e.target.nextElementSibling.className !== 'image-placeholder') {
                                                            const placeholder = document.createElement('div');
                                                            placeholder.className = 'image-placeholder';
                                                            placeholder.style.cssText = 'width: 80px; height: 60px; background-color: #f0f0f0; border-radius: 4px; display: 'flex'; alignItems: 'center'; justifyContent: 'center'; color: '#999'; fontSize: '10px';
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
                                        </td> */}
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
                                        {t('admin.noAnnualReportsFound', 'No annual reports found')}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Multi-instance modals + tray (same pattern as Events) */}
            {modals.map(modal => {
                const annualReportData = modal.mode === 'edit' && modal.itemId ? annualReports.find(ar => ar._id === modal.itemId) : null;
                return (
                    <AnnualReportFormModal
                        key={modal.id}
                        isOpen={!modal.minimized}
                        onClose={() => handleModalClose(modal.id)}
                        onMinimize={() => handleMinimize(modal.id)}
                        title={modal.mode === 'edit' ? t('admin.editAnnualReport', 'Edit Annual Report') : t('admin.createAnnualReport', 'Create Annual Report')}
                        isEdit={modal.mode === 'edit'}
                        annualReportData={annualReportData}
                        modalId={modal.id}
                        onSave={async (payload) => {
                            const token = localStorage.getItem('authToken');
                            const data = {
                                year: parseInt(payload.year),
                                title: payload.title,
                                description: payload.description,
                            };
                            const pdfFile = payload.pdfFile;
                            const coverImageFile = payload.coverImageFile || null;
                            if (modal.mode === 'edit') {
                                await updateAnnualReport(modal.itemId, data, pdfFile, coverImageFile, token);
                            } else {
                                await createAnnualReport(data, pdfFile, coverImageFile, token);
                            }
                            showSuccessToast(modal.mode === 'edit' ? t('admin.annualReportUpdated', 'Annual report updated successfully') : t('admin.annualReportCreated', 'Annual report created successfully'));
                            refetch();
                            handleModalClose(modal.id);
                        }}
                    />
                );
            })}

            {/* Tray */}
            {(() => {
                const minimized = modals.filter(m => m.minimized);
                const draftList = draftManager.getAllDrafts();
                const openIds = new Set(modals.map(m => m.id));
                const draftsNotOpen = draftList.filter(d => d.modalId?.startsWith('annualreport-') && !openIds.has(d.modalId));
                if (minimized.length === 0 && draftsNotOpen.length === 0) return null;
                return (
                    <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#f8f9fa', borderTop: '1px solid #e3e8ef', padding: '6px 10px', display: 'flex', gap: '8px', zIndex: 9999, flexWrap: 'wrap', alignItems: 'center' }}>
                        <div style={{ display: 'flex', gap: 8, marginRight: 12 }}>
                            <button
                                onClick={() => {
                                    // clear unsaved drafts
                                    try {
                                        const allDrafts = draftManager.getAllDrafts().filter(d => d.modalId?.startsWith('annualreport-'));
                                        const unsavedIds = new Set(allDrafts.filter(d => !d?.data?._id).map(d => d.modalId));
                                        minimized.forEach(m => { if (!draftManager.loadDraft(m.id)) unsavedIds.add(m.id); });
                                        unsavedIds.forEach(id => { try { draftManager.deleteDraft(id); } catch {} });
                                        setModals(prev => {
                                            const next = prev.filter(m => !unsavedIds.has(m.id));
                                            localStorage.setItem('annualreport-modal-instances', JSON.stringify(next));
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
                                            localStorage.setItem('annualreport-modal-instances', JSON.stringify(next));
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
                                        try {
                                            draftList.filter(d => d.modalId?.startsWith('annualreport-')).forEach(d => draftManager.deleteDraft(d.modalId));
                                        } catch {}
                                        setModals([]);
                                        localStorage.setItem('annualreport-modal-instances', JSON.stringify([]));
                                    }}
                                    title="Clear all drafts"
                                    style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #e3e8ef', background: '#fff', cursor: 'pointer', color: '#c00' }}
                                >
                                    <i className="fas fa-trash" style={{ marginRight: 6 }}></i> Clear all
                                </button>
                            )}
                        </div>

                        {/* Minimized active */}
                        {minimized.map(m => {
                            const draft = draftManager.loadDraft(m.id);
                            const title = draft?.data?.title?.en || draft?.data?.title?.per || draft?.data?.title?.ps || (m.mode === 'edit' ? 'Editing Annual Report' : 'New Annual Report');
                            return (
                                <div key={m.id} style={{ display: 'inline-flex' }}>
                                    <button
                                        onClick={() => {
                                            setModals(prev => {
                                                const next = prev.map(x => x.id === m.id ? { ...x, minimized: false } : x);
                                                localStorage.setItem('annualreport-modal-instances', JSON.stringify(next));
                                                return next;
                                            });
                                        }}
                                        style={{
                                            padding: '6px 12px',
                                            borderRadius: 6,
                                            border: '1px solid #e3e8ef',
                                            background: '#fff',
                                            cursor: 'pointer',
                                            fontSize: '13px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            maxWidth: '200px',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap'
                                        }}
                                        title={title}
                                    >
                                        <i className="fas fa-file-alt" style={{ fontSize: '11px', color: '#0f68bb' }}></i>
                                        <span>{title}</span>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleModalClose(m.id);
                                            }}
                                            style={{
                                                background: 'none',
                                                border: 'none',
                                                color: '#999',
                                                cursor: 'pointer',
                                                padding: '0',
                                                fontSize: '12px',
                                                marginLeft: '4px'
                                            }}
                                            title="Close"
                                        >
                                            <i className="fas fa-times"></i>
                                        </button>
                                    </button>
                                </div>
                            );
                        })}

                        {/* Drafts not open */}
                        {draftsNotOpen.map(d => {
                            const title = d.data?.title?.en || d.data?.title?.per || d.data?.title?.ps || 'Draft Annual Report';
                            return (
                                <div key={d.modalId} style={{ display: 'inline-flex' }}>
                                    <button
                                        onClick={() => {
                                            const newModal = { id: d.modalId, mode: d.data?._id ? 'edit' : 'create', minimized: false, itemId: d.data?._id || null };
                                            setModals(prev => {
                                                const next = [...prev.filter(m => m.id !== d.modalId), newModal];
                                                localStorage.setItem('annualreport-modal-instances', JSON.stringify(next));
                                                return next;
                                            });
                                        }}
                                        style={{
                                            padding: '6px 12px',
                                            borderRadius: 6,
                                            border: '1px solid #e3e8ef',
                                            background: '#f8f9fa',
                                            cursor: 'pointer',
                                            fontSize: '13px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            maxWidth: '200px',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap'
                                        }}
                                        title={title}
                                    >
                                        <i className="fas fa-file-alt" style={{ fontSize: '11px', color: '#999' }}></i>
                                        <span>{title}</span>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                try { draftManager.deleteDraft(d.modalId); } catch {}
                                                setModals(prev => prev.filter(m => m.id !== d.modalId));
                                            }}
                                            style={{
                                                background: 'none',
                                                border: 'none',
                                                color: '#999',
                                                cursor: 'pointer',
                                                padding: '0',
                                                fontSize: '12px',
                                                marginLeft: '4px'
                                            }}
                                            title="Delete draft"
                                        >
                                            <i className="fas fa-times"></i>
                                        </button>
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                );
            })()}
        </AdminLayout>
    );
};

export default AnnualReportsList;

