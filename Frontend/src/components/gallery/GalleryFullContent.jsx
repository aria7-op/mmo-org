import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { HashLink as Link } from 'react-router-hash-link';
import { Gallery } from 'react-photoswipe-gallery';
import { useGallery } from '../../hooks/useGallery';
import { formatMultilingualContent } from '../../utils/apiUtils';
import SingleGalleryItem from './SingleGalleryItem';
import { useTranslation } from 'react-i18next';
import LoadingSpinner from '../common/LoadingSpinner';

const GalleryFullContent = () => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    const galleryRef = useRef(null);
    const [filter, setFilter] = useState('*');
    const [page, setPage] = useState(1);
    const [allItems, setAllItems] = useState([]);
    const [currentSlide, setCurrentSlide] = useState(0);
    const itemsPerSlide = 8; // 2 rows × 4 columns
    const limit = 12; // Items per page

    // Fetch gallery items from API - only published items
    const { galleryItems, pagination, loading, error, refetch } = useGallery({
        status: 'published',
        page: page,
        limit: limit
    });

    // Accumulate items when loading more pages
    useEffect(() => {
        if (galleryItems && galleryItems.length > 0) {
            if (page === 1) {
                // First page - replace items
                setAllItems(galleryItems);
            } else {
                // Subsequent pages - append items
                setAllItems(prev => [...prev, ...galleryItems]);
            }
        }
    }, [galleryItems, page]);

    // Extract unique categories from all gallery items
    const categories = useMemo(() => {
        if (!allItems || allItems.length === 0) return [];
        
        const uniqueCategories = new Set();
        allItems.forEach(item => {
            if (item.category) {
                const categoryEn = item.category.en || '';
                if (categoryEn) {
                    uniqueCategories.add(categoryEn.toLowerCase());
                }
            }
        });
        
        return Array.from(uniqueCategories);
    }, [allItems]);

    // Map backend category to CSS class for Isotope filtering
    const getCategoryClass = useCallback((category) => {
        if (!category) return '';
        const categoryEn = (category.en || '').toLowerCase();
        // Map common category names to CSS classes
        // Check for 'causes' first before 'cause' to avoid conflicts
        if (categoryEn.includes('causes')) return 'causes';
        if (categoryEn.includes('event')) return 'event';
        if (categoryEn.includes('donation')) return 'donation';
        if (categoryEn.includes('cause')) return 'causes';
        // Handle multi-word categories like "humanitarian aid", "food assistance", "agriculture"
        return categoryEn.replace(/\s+/g, '-');
    }, []);

    // Filter items based on current filter and get visible items for current slide
    const filteredItems = useMemo(() => {
        if (!allItems || allItems.length === 0) return [];
        
        if (filter === '*') {
            return allItems;
        }
        
        return allItems.filter(item => {
            const categoryClass = getCategoryClass(item.category);
            return categoryClass === filter;
        });
    }, [allItems, filter, getCategoryClass]);

    // Get items for current slide (8 items per slide)
    const visibleItems = useMemo(() => {
        const startIndex = currentSlide * itemsPerSlide;
        return filteredItems.slice(startIndex, startIndex + itemsPerSlide);
    }, [filteredItems, currentSlide, itemsPerSlide]);

    // Calculate total slides
    const totalSlides = Math.ceil(filteredItems.length / itemsPerSlide);


    // Initialize layout when visible items change (simplified without Isotope)
    useEffect(() => {
        if (!galleryRef.current) return;

        if (!visibleItems || visibleItems.length === 0) {
            return;
        }

        // CSS Grid handles the layout automatically, just ensure container is ready
        if (galleryRef.current) {
            // Trigger a reflow to ensure layout is recalculated
            galleryRef.current.style.display = 'grid';
        }

        return () => {
            // Cleanup
        };
    }, [visibleItems]);

    // Cleanup on unmount (no Isotope to destroy)
    useEffect(() => {
        return () => {
            // Cleanup
        };
    }, []);

    const handleLoadMore = () => {
        if (pagination && page < pagination.pages) {
            setPage(prev => prev + 1);
        }
    };

    const handleFilterChange = (newFilter) => {
        setFilter(newFilter);
        setCurrentSlide(0); // Reset to first slide when filter changes
        
        // If filtering and we don't have enough items, try to load more
        // This helps when filtering to a category that might have more items
        setTimeout(() => {
            const filteredCount = allItems.filter(item => {
                if (newFilter === '*') return true;
                const categoryClass = getCategoryClass(item.category);
                return categoryClass === newFilter;
            }).length;
            
            // If we have less than 8 items for this filter and can load more, do it
            if (filteredCount < itemsPerSlide && pagination && page < pagination.pages && !loading) {
                handleLoadMore();
            }
        }, 100);
    };

    const handleNextSlide = () => {
        if (currentSlide < totalSlides - 1) {
            const nextSlide = currentSlide + 1;
            const nextStartIndex = nextSlide * itemsPerSlide;
            
            // Check if we need to load more items from API
            // If the next slide would show items beyond what we have loaded
            const needsMoreItems = nextStartIndex + itemsPerSlide > filteredItems.length;
            const canLoadMore = pagination && page < pagination.pages && !loading;
            
            if (needsMoreItems && canLoadMore) {
                // Load more items from API
                handleLoadMore();
            }
            
            setCurrentSlide(nextSlide);
        }
    };

    const handlePrevSlide = () => {
        if (currentSlide > 0) {
            setCurrentSlide(prev => prev - 1);
        }
    };

    if (loading) {
        return (
            <div className="gallery-full-sec pt-120 pb-120">
                <div className="container">
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
                        <LoadingSpinner />
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="gallery-full-sec pt-120 pb-120">
                <div className="container">
                    <div style={{ padding: '20px', backgroundColor: '#fee', color: '#c33', borderRadius: '4px', textAlign: 'center' }}>
                        {t('error', 'Error loading gallery')}: {error.message || 'Unknown error'}
                    </div>
                </div>
            </div>
        );
    }

    const hasMorePages = pagination && page < pagination.pages;

    return (
        <>
            <div className="gallery-full-sec pt-120 pb-120" style={{ 
                position: 'relative', 
                zIndex: 1,
                minHeight: '600px',
                backgroundColor: '#fff'
            }}>
                <div className="blog-gallery" style={{ 
                    position: 'relative', 
                    zIndex: 1,
                    minHeight: '400px'
                }}>
                    <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center', 
                        marginBottom: '30px',
                        flexDirection: isRTL ? 'row-reverse' : 'row'
                    }}>
                        <div style={{ flex: 1 }}></div>
                        <div style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '10px',
                            flexDirection: isRTL ? 'row-reverse' : 'row'
                        }}>
                            {/* Carousel Navigation Buttons */}
                            {totalSlides > 1 && (
                                <>
                                    <button
                                        onClick={handlePrevSlide}
                                        disabled={currentSlide === 0}
                                        style={{
                                            padding: '10px 15px',
                                            backgroundColor: currentSlide === 0 ? '#95a5a6' : '#0f68bb',
                                            color: '#fff',
                                            border: 'none',
                                            borderRadius: '4px',
                                            cursor: currentSlide === 0 ? 'not-allowed' : 'pointer',
                                            fontWeight: '500',
                                            fontSize: '14px',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            transition: 'background-color 0.3s',
                                            opacity: currentSlide === 0 ? 0.6 : 1
                                        }}
                                        onMouseEnter={(e) => {
                                            if (currentSlide > 0) e.target.style.backgroundColor = '#0d5ba0';
                                        }}
                                        onMouseLeave={(e) => {
                                            if (currentSlide > 0) e.target.style.backgroundColor = '#0f68bb';
                                        }}
                                    >
                                        <i className="fas fa-chevron-left"></i>
                                        <span>{t('gallery.prev', 'Prev')}</span>
                                    </button>
                                    <span style={{ 
                                        padding: '0 10px', 
                                        fontSize: '14px', 
                                        color: '#666',
                                        fontWeight: '500'
                                    }}>
                                        {currentSlide + 1} / {totalSlides}
                                    </span>
                                    <button
                                        onClick={handleNextSlide}
                                        disabled={currentSlide >= totalSlides - 1}
                                        style={{
                                            padding: '10px 15px',
                                            backgroundColor: currentSlide >= totalSlides - 1 ? '#95a5a6' : '#0f68bb',
                                            color: '#fff',
                                            border: 'none',
                                            borderRadius: '4px',
                                            cursor: currentSlide >= totalSlides - 1 ? 'not-allowed' : 'pointer',
                                            fontWeight: '500',
                                            fontSize: '14px',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            transition: 'background-color 0.3s',
                                            opacity: currentSlide >= totalSlides - 1 ? 0.6 : 1
                                        }}
                                        onMouseEnter={(e) => {
                                            if (currentSlide < totalSlides - 1) e.target.style.backgroundColor = '#0d5ba0';
                                        }}
                                        onMouseLeave={(e) => {
                                            if (currentSlide < totalSlides - 1) e.target.style.backgroundColor = '#0f68bb';
                                        }}
                                    >
                                        <span>{t('gallery.next', 'Next')}</span>
                                        <i className="fas fa-chevron-right"></i>
                                    </button>
                                </>
                            )}
                            {/* Load More Button (if needed) */}
                            {hasMorePages && (
                                <button
                                    onClick={handleLoadMore}
                                    disabled={loading}
                                    style={{
                                        padding: '10px 20px',
                                        backgroundColor: loading ? '#95a5a6' : '#0f68bb',
                                        color: '#fff',
                                        border: 'none',
                                        borderRadius: '4px',
                                        cursor: loading ? 'not-allowed' : 'pointer',
                                        fontWeight: '500',
                                        fontSize: '14px',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        transition: 'background-color 0.3s',
                                        marginLeft: isRTL ? '0' : '10px',
                                        marginRight: isRTL ? '10px' : '0'
                                    }}
                                    onMouseEnter={(e) => {
                                        if (!loading) e.target.style.backgroundColor = '#0d5ba0';
                                    }}
                                    onMouseLeave={(e) => {
                                        if (!loading) e.target.style.backgroundColor = '#0f68bb';
                                    }}
                                >
                                    {loading ? (
                                        <>
                                            <i className="fas fa-spinner fa-spin"></i>
                                            <span>{t('gallery.loading', 'Loading...')}</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>{t('gallery.loadMore', 'Load More')}</span>
                                            <i className="fas fa-arrow-right"></i>
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    </div>
                    <Gallery>
                        <ul className="simplefilter">
                            <li className={filter === '*' ? 'active' : ''} onClick={() => handleFilterChange('*')}>
                                {t('gallery.all', 'All')}
                            </li>
                            {categories.map((cat) => {
                                const categoryClass = getCategoryClass({ en: cat });
                                return (
                                    <li 
                                        key={cat}
                                        className={filter === categoryClass ? 'active' : ''} 
                                        onClick={() => handleFilterChange(categoryClass)}
                                    >
                                        {cat.charAt(0).toUpperCase() + cat.slice(1)}
                                    </li>
                                );
                            })}
                            {/* Fallback filters if no categories found */}
                            {categories.length === 0 && (
                                <>
                                    <li className={filter === 'causes' ? 'active' : ''} onClick={() => handleFilterChange('causes')}>
                                        {t('gallery.causes', 'Causes')}
                                    </li>
                                    <li className={filter === 'event' ? 'active' : ''} onClick={() => handleFilterChange('event')}>
                                        {t('gallery.event', 'Event')}
                                    </li>
                                    <li className={filter === 'donation' ? 'active' : ''} onClick={() => handleFilterChange('donation')}>
                                        {t('gallery.donation', 'Donation')}
                                    </li>
                                </>
                            )}
                        </ul>

                        <div className="row" ref={galleryRef} style={{ position: 'relative', zIndex: 1, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
                            {visibleItems && visibleItems.length > 0 ? (
                                visibleItems.map((gallery) => {
                                    const categoryClass = getCategoryClass(gallery.category);
                                    return (
                                        <div 
                                            className={`gallery-items ${categoryClass}`} 
                                            key={gallery._id}
                                            style={{ position: 'relative', zIndex: 1, display: 'block' }}
                                        >
                                            <SingleGalleryItem gallery={gallery} />
                                        </div>
                                    );
                                })
                            ) : (
                                !loading && (
                                    <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', position: 'relative', zIndex: 1 }}>
                                        <p>{t('gallery.noItems', 'No gallery items found')}</p>
                                    </div>
                                )
                            )}
                        </div>
                    </Gallery>
                </div>
            </div>
        </>
    );
};

export default GalleryFullContent;