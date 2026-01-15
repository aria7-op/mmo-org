import React, { useState, useEffect, useMemo } from 'react';
import { useEvents } from '../../hooks/useEvents';
import { deleteEvent, getEventById, createEvent, updateEvent } from '../../services/events.service';
import { formatMultilingualContent, getImageUrlFromObject, formatDate } from '../../utils/apiUtils';
import { showSuccessToast, showErrorToast } from '../../utils/errorHandler';
import { useTranslation } from 'react-i18next';
import AdminLayout from '../layouts/AdminLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EventsFormModal from '../components/EventsFormModal';
import EventFormContent from '../components/forms/EventFormContent';
import { draftManager } from '../../utils/draftManager';

const EventsList = () => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    const [filter, setFilter] = useState({ 
        status: 'all', 
        page: 1, 
        limit: 20,
        search: '',
        category: 'all',
        featured: 'all',
        startDate: '',
        endDate: ''
    });
    const { events, loading, error, refetch } = useEvents(filter);
    const [searchInput, setSearchInput] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');

    // Debounce search input like News
    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(searchInput), 500);
        return () => clearTimeout(timer);
    }, [searchInput]);

    // Update filter when debounced changes
    useEffect(() => {
        if (filter.search !== debouncedSearch) {
            setFilter(prev => ({ ...prev, search: debouncedSearch, page: 1 }));
        }
    }, [debouncedSearch, filter.search]);

    // Client-side filtered events for instant feedback
    const filteredEvents = useMemo(() => {
        if (!events || events.length === 0) return [];
        if (!debouncedSearch.trim()) return events;
        const searchTerm = debouncedSearch.toLowerCase().trim();
        return events.filter(item => {
            const titleEn = (item.title?.en || '').toLowerCase();
            const titlePer = (item.title?.per || '').toLowerCase();
            const titlePs = (item.title?.ps || '').toLowerCase();
            const summaryEn = (item.summary?.en || '').toLowerCase();
            const summaryPer = (item.summary?.per || '').toLowerCase();
            const summaryPs = (item.summary?.ps || '').toLowerCase();
            return (
                titleEn.includes(searchTerm) || titlePer.includes(searchTerm) || titlePs.includes(searchTerm) ||
                summaryEn.includes(searchTerm) || summaryPer.includes(searchTerm) || summaryPs.includes(searchTerm)
            );
        });
    }, [events, debouncedSearch]);
    const [deleting, setDeleting] = useState(null);
    const [modals, setModals] = useState(() => {
        try {
            const saved = localStorage.getItem('event-modal-instances');
            return saved ? JSON.parse(saved) : [];
        } catch { return []; }
    });
    const [trayTick, setTrayTick] = useState(0);

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this event?')) return;
        setDeleting(id);
        try {
            const token = localStorage.getItem('authToken');
            await deleteEvent(id, token);
            showSuccessToast('Event deleted successfully');
            refetch();
        } catch (error) {
            console.error('Delete error:', error);
        } finally {
            setDeleting(null);
        }
    };

    const handleCreate = () => {
        const id = `event-modal-${Date.now()}-${Math.random().toString(36).slice(2,9)}`;
        const instance = { id, mode: 'create', minimized: false };
        setModals(prev => {
            const next = [...prev, instance];
            localStorage.setItem('event-modal-instances', JSON.stringify(next));
            return next;
        });
    };

    const handleEdit = async (id) => {
        try {
            const token = localStorage.getItem('token');
            const eventData = await getEventById(id, token);
            const instance = { id: `event-modal-${id}-${Date.now()}`, mode: 'edit', minimized: false, eventId: id, data: eventData?.data || eventData };
            setModals(prev => {
                const next = [...prev, instance];
                localStorage.setItem('event-modal-instances', JSON.stringify(next));
                return next;
            });
        } catch (e) { console.error('Failed to load event for edit', e); }
    };

    const handleModalClose = (id) => {
        setModals(prev => {
            const next = prev.filter(m => m.id !== id);
            localStorage.setItem('event-modal-instances', JSON.stringify(next));
            return next;
        });
    };

    const handleSaveSuccess = () => {
        showSuccessToast('Saved successfully');
        refetch();
    };

    if (loading) return <AdminLayout><LoadingSpinner /></AdminLayout>;

    return (
        <AdminLayout>
            <div className="admin-events-list" style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                    <h1 style={{ fontSize: '28px', color: '#2c3e50' }}>{t('admin.events')} {t('admin.management', 'Management')}</h1>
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
                            flexDirection: isRTL ? 'row-reverse' : 'row'
                        }}
                        onMouseEnter={(e) => e.target.style.backgroundColor = '#0d5ba0'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = '#0f68bb'}
                    >
                        <i className="fas fa-plus"></i> 
                        <span>{t('admin.create')} {t('admin.events')}</span>
                    </button>
                </div>

                {/* Filters panel (ported from News) */}
                <div style={{ 
                    marginBottom: '25px', 
                    backgroundColor: '#fff',
                    borderRadius: '12px',
                    border: '1px solid #e3e8ef',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}>
                    {/* Filter Header */}
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '16px 20px',
                        borderBottom: '1px solid #e3e8ef',
                        backgroundColor: '#f8fafc'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <i className="fas fa-filter" style={{ color: '#64748b', fontSize: '16px' }}></i>
                            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>
                                {t('admin.filters', 'Filters')}
                            </h3>
                            {(filter.status !== 'all' || filter.category !== 'all' || filter.featured !== 'all' || 
                              filter.startDate || filter.endDate || searchInput) && (
                                <span style={{
                                    backgroundColor: '#3b82f6',
                                    color: '#fff',
                                    padding: '2px 8px',
                                    borderRadius: '12px',
                                    fontSize: '11px',
                                    fontWeight: '500'
                                }}>
                                    {t('admin.active', 'Active')}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Basic Filters */}
                    <div style={{ padding: '20px' }}>
                        <div style={{ 
                            display: 'grid', 
                            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                            gap: '16px',
                            alignItems: 'end'
                        }}>
                            {/* Search */}
                            <div style={{ gridColumn: 'span 2' }}>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>
                                    <i className="fas fa-search" style={{ marginRight: '6px', color: '#9ca3af' }}></i>
                                    {t('admin.search', 'Search')}
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        type="text"
                                        placeholder={t('admin.searchPlaceholder', 'Search by title or summary...')}
                                        value={searchInput}
                                        onChange={(e) => setSearchInput(e.target.value)}
                                        style={{ width: '100%', padding: '10px 40px 10px 12px', borderRadius: '8px', border: '2px solid #e5e7eb', fontSize: '14px', transition: 'border-color 0.2s', backgroundColor: '#fff' }}
                                        onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                        onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                                    />
                                    {searchInput && (
                                        <button onClick={() => setSearchInput('')} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', padding: '4px', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <i className="fas fa-times"></i>
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Status Filter */}
                            <div>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>
                                    <i className="fas fa-flag" style={{ marginRight: '6px', color: '#9ca3af' }}></i>
                                    {t('admin.status', 'Status')}
                                </label>
                                <select
                                    value={filter.status}
                                    onChange={(e) => setFilter(prev => ({ ...prev, status: e.target.value, page: 1 }))}
                                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '2px solid #e5e7eb', fontSize: '14px', backgroundColor: '#fff', cursor: 'pointer', transition: 'border-color 0.2s' }}
                                    onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                                >
                                    <option value="all">{t('admin.allStatus', 'All Status')}</option>
                                    <option value="Published">{t('admin.published', 'Published')}</option>
                                    <option value="Draft">{t('admin.draft', 'Draft')}</option>
                                    <option value="Archived">{t('admin.archived', 'Archived')}</option>
                                </select>
                            </div>

                            {/* Featured Filter */}
                            <div>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>
                                    <i className="fas fa-star" style={{ marginRight: '6px', color: '#9ca3af' }}></i>
                                    {t('admin.featured', 'Featured')}
                                </label>
                                <select
                                    value={filter.featured}
                                    onChange={(e) => setFilter(prev => ({ ...prev, featured: e.target.value, page: 1 }))}
                                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '2px solid #e5e7eb', fontSize: '14px', backgroundColor: '#fff', cursor: 'pointer', transition: 'border-color 0.2s' }}
                                >
                                    <option value="all">{t('admin.allFeatured', 'All')}</option>
                                    <option value="true">{t('admin.featuredOnly', 'Featured Only')}</option>
                                    <option value="false">{t('admin.notFeatured', 'Not Featured')}</option>
                                </select>
                            </div>

                            {/* Date Range */}
                            <div>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>
                                    <i className="fas fa-calendar" style={{ marginRight: '6px', color: '#9ca3af' }}></i>
                                    {t('admin.dateRange', 'Date Range')}
                                </label>
                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                    <input type="date" value={filter.startDate} onChange={(e) => setFilter(prev => ({ ...prev, startDate: e.target.value, page: 1 }))} style={{ flex: 1, padding: '8px 10px', borderRadius: '6px', border: '2px solid #e5e7eb', fontSize: '13px', backgroundColor: '#fff', cursor: 'pointer', transition: 'border-color 0.2s' }} />
                                    <span style={{ color: '#6b7280', fontSize: '14px' }}>{t('admin.to', 'to')}</span>
                                    <input type="date" value={filter.endDate} onChange={(e) => setFilter(prev => ({ ...prev, endDate: e.target.value, page: 1 }))} style={{ flex: 1, padding: '8px 10px', borderRadius: '6px', border: '2px solid #e5e7eb', fontSize: '13px', backgroundColor: '#fff', cursor: 'pointer', transition: 'border-color 0.2s' }} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div style={{ backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', overflow: 'hidden', direction: isRTL ? 'rtl' : 'ltr' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.image', 'Image')}</th>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.title', 'Title')}</th>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.date', 'Date')}</th>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.created', 'Created')}</th>
                                <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600' }}>{t('admin.actions')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredEvents && filteredEvents.length > 0 ? (
                                filteredEvents.map((item) => (
                                    <tr key={item._id} style={{ borderBottom: '1px solid #dee2e6' }}>
                                        <td style={{ padding: '12px' }}>
                                            {item.image ? (
                                                <img 
                                                    src={getImageUrlFromObject(item.image)} 
                                                    alt={formatMultilingualContent(item.title, i18n.language)} 
                                                    style={{ width: '80px', height: '60px', objectFit: 'cover', borderRadius: '4px', backgroundColor: '#f0f0f0' }}
                                                    loading="lazy"
                                                    onError={(e) => {
                                                        // Hide broken image and show placeholder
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
                                        <td style={{ padding: '12px' }}>{formatMultilingualContent(item.title, i18n.language)}</td>
                                        <td style={{ padding: '12px' }}>{formatDate(item.eventDate || item.date)}</td>
                                        <td style={{ padding: '12px' }}>{formatDate(item.createdAt)}</td>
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
                                                        fontSize: '12px',
                                                        cursor: 'pointer',
                                                        transition: 'background-color 0.2s'
                                                    }}
                                                    onMouseEnter={(e) => e.target.style.backgroundColor = '#2980b9'}
                                                    onMouseLeave={(e) => e.target.style.backgroundColor = '#3498db'}
                                                >
                                                    <i className="fas fa-edit"></i>
                                                </button>
                                                <button onClick={() => handleDelete(item._id)} disabled={deleting === item._id} style={{ padding: '6px 12px', backgroundColor: deleting === item._id ? '#95a5a6' : '#e74c3c', color: '#fff', border: 'none', borderRadius: '4px', cursor: deleting === item._id ? 'not-allowed' : 'pointer', fontSize: '12px', transition: 'background-color 0.2s' }}>
                                                    {deleting === item._id ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-trash"></i>}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr><td colSpan="5" style={{ padding: '40px', textAlign: 'center', color: '#666' }}>No events found</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Multi-instance modals + tray (same pattern as Success Stories) */}
                {/* Tray */}
                {(() => {
                  const minimized = modals.filter(m => m.minimized);
                  const draftList = draftManager.getAllDrafts('events');
                  const openIds = new Set(modals.map(m => m.id));
                  const draftsNotOpen = draftList.filter(d => d.modalId?.startsWith('event-') && !openIds.has(d.modalId));
                  if (minimized.length === 0 && draftsNotOpen.length === 0) return null;
                  return (
                    <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#f8f9fa', borderTop: '1px solid #e3e8ef', padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: '8px', zIndex: 9999, boxShadow: '0 -2px 8px rgba(0,0,0,0.1)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <span style={{ fontSize: '12px', color: '#666', fontWeight: '500' }}>Drafts & Windows</span>
                          <div style={{ height: '1px', width: '20px', background: '#ddd' }}></div>
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            onClick={() => {
                              try {
                                const allDrafts = draftManager.getAllDrafts('events');
                                const unsavedIds = new Set(
                                  allDrafts
                                    .filter(d => !d?.data?._id)
                                    .map(d => d.modalId)
                                );
                                minimized.forEach(m => { if (!draftManager.loadDraft(m.id, 'events')) unsavedIds.add(m.id); });
                                unsavedIds.forEach(id => { try { draftManager.deleteDraft(id, 'events'); } catch {} });
                                setModals(prev => {
                                  const next = prev.filter(m => !unsavedIds.has(m.id));
                                  localStorage.setItem('event-modal-instances', JSON.stringify(next));
                                  return next;
                                });
                              } catch {}
                            }}
                            title="Clear unsaved drafts"
                            style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #e3e8ef', background: '#fff', cursor: 'pointer', fontSize: '12px' }}
                          >
                            <i className="fas fa-eraser" style={{ marginRight: 6 }}></i> Clear unsaved
                          </button>
                          {(minimized.length > 0) && (
                            <button
                              onClick={() => {
                                setModals(prev => {
                                  const next = prev.map(x => x.minimized ? { ...x, minimized: false } : x);
                                  localStorage.setItem('event-modal-instances', JSON.stringify(next));
                                  return next;
                                });
                              }}
                              title="Restore all"
                              style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #e3e8ef', background: '#fff', cursor: 'pointer', fontSize: '12px' }}
                            >
                              <i className="fas fa-window-restore" style={{ marginRight: 6 }}></i> Restore all
                            </button>
                          )}
                          {(minimized.length > 0 || draftsNotOpen.length > 0) && (
                            <button
                              onClick={() => {
                                try { draftList.forEach(d => draftManager.deleteDraft(d.modalId, 'events')); } catch {}
                                setModals([]);
                                localStorage.setItem('event-modal-instances', JSON.stringify([]));
                              }}
                              title="Clear all drafts"
                              style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #e3e8ef', background: '#fff', cursor: 'pointer', color: '#c00', fontSize: '12px' }}
                            >
                              <i className="fas fa-trash" style={{ marginRight: 6 }}></i> Clear all
                            </button>
                          )}
                        </div>
                      </div>

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                    {/* Minimized active windows */}
                    {minimized.map(m => {
                      const draft = draftManager.loadDraft(m.id, 'events');
                      const summary = draft ? draftManager.getDraftSummary(draft) : { title: m.mode === 'edit' ? 'Editing Event' : 'New Event' };
                      return (
                        <div key={m.id} style={{ position: 'relative', display: 'inline-flex' }}>
                          <button
                            onClick={() => {
                              setModals(prev => {
                                const next = prev.map(x => x.id === m.id ? { ...x, minimized: false } : x);
                                localStorage.setItem('event-modal-instances', JSON.stringify(next));
                                return next;
                              });
                            }}
                            title="Restore draft"
                            style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #e3e8ef', background: '#fff', boxShadow: '0 1px 2px rgba(0,0,0,0.05)', cursor: 'pointer' }}
                          >
                            <i className="fas fa-window-restore" style={{ marginRight: 8 }}></i>
                            {summary.title || (m.mode === 'edit' ? 'Editing Event' : 'New Event')}
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              try { draftManager.deleteDraft(m.id, 'events'); } catch {}
                              setModals(prev => {
                                const next = prev.filter(x => x.id !== m.id);
                                localStorage.setItem('event-modal-instances', JSON.stringify(next));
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
                                // Replace any existing instance with same id to avoid stale minimized state
                                const filtered = prev.filter(x => x.id !== d.modalId);
                                const next = [...filtered, instance];
                                localStorage.setItem('event-modal-instances', JSON.stringify(next));
                                return next;
                              });
                              // Ensure it opens unminimized even if an existing instance was minimized
                              setTimeout(() => {
                                setModals(prev => prev.map(x => x.id === d.modalId ? { ...x, minimized: false } : x));
                              }, 10);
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
                              try { draftManager.deleteDraft(d.modalId, 'events'); } catch {}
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
                    </div>
                  );
                })()}

                {/* Render modals */}
                {modals.map(m => (
                  <EventsFormModal
                    key={m.id}
                    isOpen={true}
                    onClose={() => handleModalClose(m.id)}
                    eventData={m.data || null}
                    isEdit={m.mode === 'edit'}
                    minimized={m.minimized}
                    modalId={m.id}
                    onMinimize={() => {
                      setModals(prev => {
                        const next = prev.map(x => x.id === m.id ? { ...x, minimized: true } : x);
                        localStorage.setItem('event-modal-instances', JSON.stringify(next));
                        return next;
                      });
                    }}
                    onRestore={() => {
                      setModals(prev => {
                        const next = prev.map(x => x.id === m.id ? { ...x, minimized: false } : x);
                        localStorage.setItem('event-modal-instances', JSON.stringify(next));
                        return next;
                      });
                    }}
                    onSave={async (data, file) => {
                      const token = localStorage.getItem('token');
                      if (m.mode === 'edit' && m.eventId) {
                        return await updateEvent(m.eventId, data, file, token);
                      } else {
                        return await createEvent(data, file, token);
                      }
                    }}
                  />
                ))}
            </div>
        </AdminLayout>
    );
};

export default EventsList;

