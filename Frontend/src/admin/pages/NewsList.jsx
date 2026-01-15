/**
 * News List Page
 * List all news with CRUD operations
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useNews } from '../../hooks/useNews';
import { deleteNews, getNewsById, createNews, updateNews } from '../../services/news.service';
import { formatMultilingualContent, getImageUrlFromObject, formatDate } from '../../utils/apiUtils';
import { showSuccessToast, showErrorToast } from '../../utils/errorHandler';
import { draftManager } from '../../utils/draftManager';
import { useTranslation } from 'react-i18next';
import AdminLayout from '../layouts/AdminLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import NewsFormModal from '../components/NewsFormModal';

const NewsList = () => {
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
        endDate: '',
        ageGroup: 'all',
        sortBy: 'createdAt',
        sortOrder: 'desc'
    });
    const [searchInput, setSearchInput] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const { news, pagination, loading, error, refetch } = useNews(filter);
    const [deleting, setDeleting] = useState(null);
    const [modals, setModals] = useState(() => {
        try {
            const saved = localStorage.getItem('news-modal-instances');
            return saved ? JSON.parse(saved) : [];
        } catch { return []; }
    });
    const [trayTick, setTrayTick] = useState(0);
    const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

    // Debounce search input (wait 500ms after user stops typing)
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchInput);
        }, 500);

        return () => clearTimeout(timer);
    }, [searchInput]);

    // Update filter when debounced search changes
    useEffect(() => {
        if (filter.search !== debouncedSearch) {
            setFilter(prev => ({ ...prev, search: debouncedSearch, page: 1 }));
        }
    }, [debouncedSearch, filter.search]);

    // Client-side filtered news for instant search feedback
    const filteredNews = useMemo(() => {
        if (!news || news.length === 0) return [];
        
        // If no search term, return all news
        if (!debouncedSearch.trim()) return news;
        
        const searchTerm = debouncedSearch.toLowerCase().trim();
        
        return news.filter(item => {
            // Search in title (all languages)
            const titleEn = (item.title?.en || '').toLowerCase();
            const titlePer = (item.title?.per || '').toLowerCase();
            const titlePs = (item.title?.ps || '').toLowerCase();
            
            // Search in content (all languages)
            const contentEn = (item.content?.en || '').toLowerCase();
            const contentPer = (item.content?.per || '').toLowerCase();
            const contentPs = (item.content?.ps || '').toLowerCase();
            
            // Search in summary (all languages)
            const summaryEn = (item.summary?.en || '').toLowerCase();
            const summaryPer = (item.summary?.per || '').toLowerCase();
            const summaryPs = (item.summary?.ps || '').toLowerCase();
            
            // Check if search term exists in any field
            return (
                titleEn.includes(searchTerm) ||
                titlePer.includes(searchTerm) ||
                titlePs.includes(searchTerm) ||
                contentEn.includes(searchTerm) ||
                contentPer.includes(searchTerm) ||
                contentPs.includes(searchTerm) ||
                summaryEn.includes(searchTerm) ||
                summaryPer.includes(searchTerm) ||
                summaryPs.includes(searchTerm)
            );
        });
    }, [news, debouncedSearch]);

    const handleDelete = async (id) => {
        if (!window.confirm(t('admin.deleteNewsConfirm'))) {
            return;
        }

        setDeleting(id);
        try {
            const token = localStorage.getItem('authToken');
            await deleteNews(id, token);
            showSuccessToast(t('admin.newsDeleted'));
            refetch();
        } catch (error) {
            console.error('Delete error:', error);
            showErrorToast(error.message || 'Failed to delete news');
        } finally {
            setDeleting(null);
        }
    };

    const handleCreate = () => {
        const id = `news-modal-${Date.now()}-${Math.random().toString(36).slice(2,9)}`;
        const instance = { id, mode: 'create', minimized: false };
        setModals(prev => {
            const next = [...prev, instance];
            localStorage.setItem('news-modal-instances', JSON.stringify(next));
            return next;
        });
    };

    const handleEdit = async (id) => {
        try {
            const token = localStorage.getItem('token');
            const newsData = await getNewsById(id, token);
            const instance = { id: `news-modal-${id}-${Date.now()}`, mode: 'edit', minimized: false, newsId: id, data: newsData?.data || newsData };
            setModals(prev => {
                const next = [...prev, instance];
                localStorage.setItem('news-modal-instances', JSON.stringify(next));
                return next;
            });
        } catch (e) { console.error('Failed to load news for edit', e); }
    };

    const handleModalClose = (id) => {
        setModals(prev => {
            const next = prev.filter(m => m.id !== id);
            localStorage.setItem('news-modal-instances', JSON.stringify(next));
            return next;
        });
    };

    const handleSaveSuccess = () => {
        showSuccessToast(editingId ? t('admin.newsUpdated', 'News updated successfully') : t('admin.newsCreated', 'News created successfully'));
        refetch();
    };

    const handleFilterChange = (key, value) => {
        setFilter(prev => ({ ...prev, [key]: value, page: 1 }));
    };

    const resetFilters = () => {
        setFilter({
            status: 'all',
            page: 1,
            limit: 20,
            search: '',
            category: 'all',
            featured: 'all',
            startDate: '',
            endDate: '',
            ageGroup: 'all',
            sortBy: 'createdAt',
            sortOrder: 'desc'
        });
        setSearchInput('');
    };

    const clearSearch = () => {
        setSearchInput('');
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
            <div className="admin-news-list" style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
                {/* Minimized tray and saved drafts */}
                {(() => {
                  const minimized = modals.filter(m => m.minimized);
                  const draftList = draftManager.getAllDrafts('news');
                  // Filter drafts not currently open as a modal instance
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
                                                      type="button"
                                                      onClick={() => {
                            try {
                              const allDrafts = draftManager.getAllDrafts();
                              const unsavedIds = new Set(
                                allDrafts
                                  .filter(d => !d?.data?._id) // drafts without persisted id
                                  .map(d => d.modalId)
                              );
                              // Also include minimized instances with no saved draft at all
                              minimized.forEach(m => { if (!draftManager.loadDraft(m.id, 'news')) unsavedIds.add(m.id); });
                              // Delete drafts and remove instances
                              unsavedIds.forEach(id => { try { draftManager.deleteDraft(id, 'news'); } catch {} });
                              setModals(prev => {
                                const next = prev.filter(m => !unsavedIds.has(m.id));
                                localStorage.setItem('news-modal-instances', JSON.stringify(next));
                                return next;
                              });
                              setTrayTick(x => x + 1);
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
                                localStorage.setItem('news-modal-instances', JSON.stringify(next));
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
                              try { draftList.forEach(d => draftManager.deleteDraft(d.modalId, 'news')); } catch {}
                              setModals([]);
                              localStorage.setItem('news-modal-instances', JSON.stringify([]));
                              setTrayTick(x => x + 1);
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
                        const draft = draftManager.loadDraft(m.id, 'news');
                        const summary = draft ? draftManager.getDraftSummary(draft) : { title: m.mode === 'edit' ? 'Editing News' : 'New News' };
                        return (
                          <div key={m.id} style={{ position: 'relative', display: 'inline-flex' }}>
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setModals(prev => {
                                  const next = prev.map(x => x.id === m.id ? { ...x, minimized: false } : x);
                                  localStorage.setItem('news-modal-instances', JSON.stringify(next));
                                  return next;
                                });
                              }}
                              title="Restore draft"
                              style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #e3e8ef', background: '#fff', boxShadow: '0 1px 2px rgba(0,0,0,0.05)', cursor: 'pointer' }}
                            >
                              <i className="fas fa-window-restore" style={{ marginRight: 8 }}></i>
                              {summary.title || (m.mode === 'edit' ? 'Editing News' : 'New News')}
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                try { draftManager.deleteDraft(m.id, 'news'); } catch {}
                                setModals(prev => {
                                  const next = prev.filter(x => x.id !== m.id);
                                  localStorage.setItem('news-modal-instances', JSON.stringify(next));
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
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                // Always create new draft instances in full (non-minimized) state
                                const instance = { id: d.modalId, mode: d.isEdit ? 'edit' : 'create', minimized: false, data: d.data };
                                setModals(prev => {
                                  // Remove any existing instance with the same ID to avoid conflicts
                                  const filtered = prev.filter(x => x.id !== d.modalId);
                                  const next = [...filtered, instance];
                                  localStorage.setItem('news-modal-instances', JSON.stringify(next));
                                  return next;
                                });
                                // Force immediate update to ensure modal opens in full state
                                setTimeout(() => {
                                  setModals(prev => prev.map(x => 
                                    x.id === d.modalId ? { ...x, minimized: false } : x
                                  ));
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
                                try { draftManager.deleteDraft(d.modalId, 'news'); } catch {}
                                // No need to update modals since this draft isn't open
                                // Force re-render by updating a benign state: reload minimized tray by cloning modals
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
                })() }
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                    <h1 style={{ fontSize: '28px', color: '#2c3e50' }}>{t('admin.newsManagement')}</h1>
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
                        <span>{t('admin.createNews')}</span>
                    </button>
                </div>

                {/* Enhanced Filters Section */}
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
                              filter.startDate || filter.endDate || filter.ageGroup !== 'all' || searchInput) && (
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
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                                style={{
                                    padding: '6px 12px',
                                    backgroundColor: showAdvancedFilters ? '#3b82f6' : '#f1f5f9',
                                    color: showAdvancedFilters ? '#fff' : '#64748b',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    fontSize: '13px',
                                    fontWeight: '500',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    transition: 'all 0.2s'
                                }}
                                onMouseEnter={(e) => {
                                    e.target.style.backgroundColor = showAdvancedFilters ? '#2563eb' : '#e2e8f0';
                                }}
                                onMouseLeave={(e) => {
                                    e.target.style.backgroundColor = showAdvancedFilters ? '#3b82f6' : '#f1f5f9';
                                }}
                            >
                                <i className="fas fa-sliders-h"></i>
                                {showAdvancedFilters ? t('admin.basicFilters', 'Basic') : t('admin.advancedFilters', 'Advanced')}
                            </button>
                            <button
                                onClick={resetFilters}
                                style={{
                                    padding: '6px 12px',
                                    backgroundColor: '#ef4444',
                                    color: '#fff',
                                    border: '1px solid #ef4444',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    fontSize: '13px',
                                    fontWeight: '500',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    transition: 'all 0.2s'
                                }}
                                onMouseEnter={(e) => e.target.style.backgroundColor = '#dc2626'}
                                onMouseLeave={(e) => e.target.style.backgroundColor = '#ef4444'}
                            >
                                <i className="fas fa-redo"></i>
                                {t('admin.resetAll', 'Reset All')}
                            </button>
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
                                <label style={{ 
                                    display: 'block', 
                                    fontSize: '13px', 
                                    fontWeight: '600', 
                                    color: '#374151',
                                    marginBottom: '6px'
                                }}>
                                    <i className="fas fa-search" style={{ marginRight: '6px', color: '#9ca3af' }}></i>
                                    {t('admin.search', 'Search')}
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        type="text"
                                        placeholder={t('admin.searchPlaceholder', 'Search by title, content, or summary...')}
                                        value={searchInput}
                                        onChange={(e) => setSearchInput(e.target.value)}
                                        style={{
                                            width: '100%',
                                            padding: '10px 40px 10px 12px',
                                            borderRadius: '8px',
                                            border: '2px solid #e5e7eb',
                                            fontSize: '14px',
                                            transition: 'border-color 0.2s',
                                            backgroundColor: '#fff'
                                        }}
                                        onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                        onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                                    />
                                    {searchInput && (
                                        <button
                                            onClick={clearSearch}
                                            style={{
                                                position: 'absolute',
                                                right: '12px',
                                                top: '50%',
                                                transform: 'translateY(-50%)',
                                                background: 'none',
                                                border: 'none',
                                                cursor: 'pointer',
                                                color: '#9ca3af',
                                                padding: '4px',
                                                borderRadius: '4px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center'
                                            }}
                                            onMouseEnter={(e) => e.target.style.backgroundColor = '#f3f4f6'}
                                            onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                                        >
                                            <i className="fas fa-times"></i>
                                        </button>
                                    )}
                                </div>
                                {searchInput && debouncedSearch && (
                                    <div style={{
                                        marginTop: '4px',
                                        fontSize: '12px',
                                        color: '#6b7280',
                                        fontStyle: 'italic'
                                    }}>
                                        {filteredNews.length} {t('admin.resultsFound', 'results found')}
                                    </div>
                                )}
                            </div>

                            {/* Status Filter */}
                            <div>
                                <label style={{ 
                                    display: 'block', 
                                    fontSize: '13px', 
                                    fontWeight: '600', 
                                    color: '#374151',
                                    marginBottom: '6px'
                                }}>
                                    <i className="fas fa-flag" style={{ marginRight: '6px', color: '#9ca3af' }}></i>
                                    {t('admin.status', 'Status')}
                                </label>
                                <select
                                    value={filter.status}
                                    onChange={(e) => handleFilterChange('status', e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '10px 12px',
                                        borderRadius: '8px',
                                        border: '2px solid #e5e7eb',
                                        fontSize: '14px',
                                        backgroundColor: '#fff',
                                        cursor: 'pointer',
                                        transition: 'border-color 0.2s'
                                    }}
                                    onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                                >
                                    <option value="all">{t('admin.allStatus', 'All Status')}</option>
                                    <option value="Published">{t('admin.published', 'Published')}</option>
                                    <option value="Draft">{t('admin.draft', 'Draft')}</option>
                                    <option value="Archived">{t('admin.archived', 'Archived')}</option>
                                </select>
                            </div>

                            {/* Category Filter */}
                            <div>
                                <label style={{ 
                                    display: 'block', 
                                    fontSize: '13px', 
                                    fontWeight: '600', 
                                    color: '#374151',
                                    marginBottom: '6px'
                                }}>
                                    <i className="fas fa-folder" style={{ marginRight: '6px', color: '#9ca3af' }}></i>
                                    {t('admin.category', 'Category')}
                                </label>
                                <select
                                    value={filter.category}
                                    onChange={(e) => handleFilterChange('category', e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '10px 12px',
                                        borderRadius: '8px',
                                        border: '2px solid #e5e7eb',
                                        fontSize: '14px',
                                        backgroundColor: '#fff',
                                        cursor: 'pointer',
                                        transition: 'border-color 0.2s'
                                    }}
                                    onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                                >
                                    <option value="all">{t('admin.allCategories', 'All Categories')}</option>
                                    <option value="General">{t('admin.general', 'General')}</option>
                                    <option value="Press">{t('admin.press', 'Press Release')}</option>
                                    <option value="Event">{t('admin.event', 'Event')}</option>
                                    <option value="Announcement">{t('admin.announcement', 'Announcement')}</option>
                                </select>
                            </div>

                            {/* Featured Filter */}
                            <div>
                                <label style={{ 
                                    display: 'block', 
                                    fontSize: '13px', 
                                    fontWeight: '600', 
                                    color: '#374151',
                                    marginBottom: '6px'
                                }}>
                                    <i className="fas fa-star" style={{ marginRight: '6px', color: '#9ca3af' }}></i>
                                    {t('admin.featured', 'Featured')}
                                </label>
                                <select
                                    value={filter.featured}
                                    onChange={(e) => handleFilterChange('featured', e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '10px 12px',
                                        borderRadius: '8px',
                                        border: '2px solid #e5e7eb',
                                        fontSize: '14px',
                                        backgroundColor: '#fff',
                                        cursor: 'pointer',
                                        transition: 'border-color 0.2s'
                                    }}
                                    onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                                >
                                    <option value="all">{t('admin.allFeatured', 'All')}</option>
                                    <option value="true">{t('admin.featuredOnly', 'Featured Only')}</option>
                                    <option value="false">{t('admin.notFeatured', 'Not Featured')}</option>
                                </select>
                            </div>
                        </div>

                        {/* Advanced Filters */}
                        {showAdvancedFilters && (
                            <div style={{ 
                                marginTop: '20px',
                                paddingTop: '20px',
                                borderTop: '1px solid #e3e8ef'
                            }}>
                                <div style={{ 
                                    display: 'grid', 
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                                    gap: '16px',
                                    alignItems: 'end'
                                }}>
                                    {/* Date Range */}
                                    <div>
                                        <label style={{ 
                                            display: 'block', 
                                            fontSize: '13px', 
                                            fontWeight: '600', 
                                            color: '#374151',
                                            marginBottom: '6px'
                                        }}>
                                            <i className="fas fa-calendar" style={{ marginRight: '6px', color: '#9ca3af' }}></i>
                                            {t('admin.dateRange', 'Date Range')}
                                        </label>
                                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                            <input
                                                type="date"
                                                value={filter.startDate}
                                                onChange={(e) => handleFilterChange('startDate', e.target.value)}
                                                style={{
                                                    flex: 1,
                                                    padding: '8px 10px',
                                                    borderRadius: '6px',
                                                    border: '2px solid #e5e7eb',
                                                    fontSize: '13px',
                                                    backgroundColor: '#fff',
                                                    cursor: 'pointer',
                                                    transition: 'border-color 0.2s'
                                                }}
                                                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                                            />
                                            <span style={{ color: '#6b7280', fontSize: '14px' }}>{t('admin.to', 'to')}</span>
                                            <input
                                                type="date"
                                                value={filter.endDate}
                                                onChange={(e) => handleFilterChange('endDate', e.target.value)}
                                                style={{
                                                    flex: 1,
                                                    padding: '8px 10px',
                                                    borderRadius: '6px',
                                                    border: '2px solid #e5e7eb',
                                                    fontSize: '13px',
                                                    backgroundColor: '#fff',
                                                    cursor: 'pointer',
                                                    transition: 'border-color 0.2s'
                                                }}
                                                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                                            />
                                        </div>
                                    </div>

                                    {/* Age Group Filter */}
                                    <div>
                                        <label style={{ 
                                            display: 'block', 
                                            fontSize: '13px', 
                                            fontWeight: '600', 
                                            color: '#374151',
                                            marginBottom: '6px'
                                        }}>
                                            <i className="fas fa-users" style={{ marginRight: '6px', color: '#9ca3af' }}></i>
                                            {t('admin.ageGroup', 'Age Group')}
                                        </label>
                                        <select
                                            value={filter.ageGroup}
                                            onChange={(e) => handleFilterChange('ageGroup', e.target.value)}
                                            style={{
                                                width: '100%',
                                                padding: '10px 12px',
                                                borderRadius: '8px',
                                                border: '2px solid #e5e7eb',
                                                fontSize: '14px',
                                                backgroundColor: '#fff',
                                                cursor: 'pointer',
                                                transition: 'border-color 0.2s'
                                            }}
                                            onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                            onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                                        >
                                            <option value="all">{t('admin.allAgeGroups', 'All Age Groups')}</option>
                                            <option value="Children">{t('admin.children', 'Children')}</option>
                                            <option value="Youth">{t('admin.youth', 'Youth')}</option>
                                            <option value="Adults">{t('admin.adults', 'Adults')}</option>
                                            <option value="Seniors">{t('admin.seniors', 'Seniors')}</option>
                                            <option value="All Ages">{t('admin.allAges', 'All Ages')}</option>
                                        </select>
                                    </div>

                                    {/* Sort Options */}
                                    <div>
                                        <label style={{ 
                                            display: 'block', 
                                            fontSize: '13px', 
                                            fontWeight: '600', 
                                            color: '#374151',
                                            marginBottom: '6px'
                                        }}>
                                            <i className="fas fa-sort" style={{ marginRight: '6px', color: '#9ca3af' }}></i>
                                            {t('admin.sortBy', 'Sort by')}
                                        </label>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <select
                                                value={filter.sortBy}
                                                onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                                                style={{
                                                    flex: 1,
                                                    padding: '10px 12px',
                                                    borderRadius: '8px',
                                                    border: '2px solid #e5e7eb',
                                                    fontSize: '14px',
                                                    backgroundColor: '#fff',
                                                    cursor: 'pointer',
                                                    transition: 'border-color 0.2s'
                                                }}
                                                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                                            >
                                                <option value="createdAt">{t('admin.dateCreated', 'Date Created')}</option>
                                                <option value="title">{t('admin.title', 'Title')}</option>
                                                <option value="views">{t('admin.views', 'Views')}</option>
                                                <option value="status">{t('admin.status', 'Status')}</option>
                                            </select>
                                            <select
                                                value={filter.sortOrder}
                                                onChange={(e) => handleFilterChange('sortOrder', e.target.value)}
                                                style={{
                                                    padding: '10px 12px',
                                                    borderRadius: '8px',
                                                    border: '2px solid #e5e7eb',
                                                    fontSize: '14px',
                                                    backgroundColor: '#fff',
                                                    cursor: 'pointer',
                                                    transition: 'border-color 0.2s'
                                                }}
                                                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                                            >
                                                <option value="desc">{t('admin.descending', '↓')}</option>
                                                <option value="asc">{t('admin.ascending', '↑')}</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {error && (
                    <div style={{ padding: '15px', backgroundColor: '#fee', color: '#c33', borderRadius: '4px', marginBottom: '20px' }}>
                        {t('admin.errorLoadingNews')}: {error.message}
                    </div>
                )}

                <div style={{ backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.image')}</th>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.title')}</th>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.status')}</th>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.views')}</th>
                                <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.created')}</th>
                                <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600' }}>{t('admin.actions')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredNews && filteredNews.length > 0 ? (
                                filteredNews.map((item) => (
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
                                        <td style={{ padding: '12px' }}>
                                            <div style={{ fontWeight: '500', marginBottom: '5px' }}>
                                                {formatMultilingualContent(item.title, i18n.language)}
                                            </div>
                                            {item.summary && (
                                                <div style={{ fontSize: '12px', color: '#666' }}>
                                                    {formatMultilingualContent(item.summary, i18n.language).substring(0, 80)}...
                                                </div>
                                            )}
                                        </td>
                                        <td style={{ padding: '12px' }}>
                                            <span style={{
                                                padding: '4px 8px',
                                                borderRadius: '4px',
                                                fontSize: '12px',
                                                fontWeight: '500',
                                                backgroundColor: item.status === 'Published' ? '#d4edda' : item.status === 'Draft' ? '#fff3cd' : '#f8d7da',
                                                color: item.status === 'Published' ? '#155724' : item.status === 'Draft' ? '#856404' : '#721c24',
                                            }}>
                                                {item.status === 'Published' ? t('admin.published') : item.status === 'Draft' ? t('admin.draft') : item.status === 'Archived' ? t('admin.archived') : item.status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '12px' }}>{item.views || 0}</td>
                                        <td style={{ padding: '12px', fontSize: '14px', color: '#666' }}>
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
                                    <td colSpan="6" style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
                                        {searchInput ? t('admin.noSearchResults', 'No results found for your search') : t('admin.noNewsFound')}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {pagination && pagination.pages > 1 && (
                    <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'center', gap: '10px' }}>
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
                            {t('admin.previous')}
                        </button>
                        <span style={{ padding: '8px 16px', display: 'flex', alignItems: 'center' }}>
                            {t('admin.page')} {pagination.current} {t('admin.of')} {pagination.pages}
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
                            {t('admin.next')}
                        </button>
                    </div>
                )}

                {/* Multi-instance modals */}
                {modals.map((m) => (
                    <NewsFormModal
                        key={m.id}
                        isOpen={true}
                        onClose={() => handleModalClose(m.id)}
                        newsData={m.data || null}
                        isEdit={m.mode === 'edit'}
                        minimized={m.minimized}
                        modalId={m.id}
                        onMinimize={() => {
                            setModals(prev => {
                                const next = prev.map(x => x.id === m.id ? { ...x, minimized: true } : x);
                                localStorage.setItem('news-modal-instances', JSON.stringify(next));
                                return next;
                            });
                        }}
                        onRestore={() => {
                            setModals(prev => {
                                const next = prev.map(x => x.id === m.id ? { ...x, minimized: false } : x);
                                localStorage.setItem('news-modal-instances', JSON.stringify(next));
                                return next;
                            });
                        }}
                        onSave={async (data, file) => {
                            const token = localStorage.getItem('token');
                            if (m.mode === 'edit' && m.newsId) {
                                return await updateNews(m.newsId, data, file, token);
                            } else {
                                return await createNews(data, file, token);
                            }
                        }}
                    />
                ))}
            </div>
        </AdminLayout>
    );
};

export default NewsList;

