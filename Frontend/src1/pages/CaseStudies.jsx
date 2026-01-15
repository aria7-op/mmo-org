import React, { useState } from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import { useCaseStudies } from '../hooks/useCaseStudies';
import { useTranslation } from 'react-i18next';
import { formatMultilingualContent, getImageUrlFromObject, truncateText, formatDate } from '../utils/apiUtils';
import NumberedPagination from '../components/others/NumberedPagination';

const CaseStudies = () => {
    const { t, i18n } = useTranslation();
    return (
        <>
            <SEOHead page="resources" customMeta={{
                title: "Case Studies - Mission Mind Organization",
                description: "Explore detailed case studies of Mission Mind Organization programs. WASH project case studies, education program case studies from Afghanistan."
            }} />
            <HeaderV1 />
            <Breadcrumb pageTitle={t('navigation.submenu.caseStudies', 'Case Studies')} breadcrumb="case-studies" pageName="/resources/case-studies" />
            <div className="event-sidebar-sec pt-120 pb-120" style={{ direction: (['dr','ps'].includes(i18n.language) ? 'rtl' : 'ltr') }}>
                <div className="container">
                    <div className="row">
                        <div className="col-lg-8 col-12">
                            <CaseStudiesList />
                        </div>
                        <div className="col-lg-4 col-12">
                            <div className="sidebar" style={{ textAlign: (['dr','ps'].includes(i18n.language) ? 'right' : 'left') }}>
                                <div className="mb-3"><div className="widget-title" style={{ fontWeight: 700, marginBottom: '8px' }}>{t('common.search', 'Search')}</div><div className="widget-body"><input type="text" className="form-control" placeholder={t('resources.searchCaseStudies', 'Search case studies')} style={{ direction: (['dr','ps'].includes(i18n.language) ? 'rtl' : 'ltr') }} /></div></div>
                                <div className="mb-3"><div className="widget-title" style={{ fontWeight: 700, marginBottom: '8px' }}>{t('common.filters', 'Filters')}</div><div className="widget-body" style={{ color: '#6b7785' }}>{t('common.comingSoon', 'Coming soon')}</div></div>
                                <div className="mb-3"><div className="widget-title" style={{ fontWeight: 700, marginBottom: '8px' }}>{t('common.recent', 'Recent')}</div><div className="widget-body" style={{ color: '#6b7785' }}>{t('common.comingSoon', 'Coming soon')}</div></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </>
    );
};

export default CaseStudies;

const CaseStudiesList = () => {
    const { t, i18n } = useTranslation();
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const { caseStudies, pagination: serverPagination, loading, error } = useCaseStudies({ status: 'Published', page, limit });
    const lang = i18n.language;

    // Build client-side pagination controls
    const pagination = serverPagination ? {
        current: serverPagination.current || page,
        pages: serverPagination.pages || 1,
        total: serverPagination.total,
        onPrev: () => setPage((p) => Math.max(1, p - 1)),
        onNext: () => setPage((p) => Math.min((serverPagination.pages || 1), p + 1)),
    } : {
        current: page,
        pages: 1,
        onPrev: () => setPage((p) => Math.max(1, p - 1)),
        onNext: () => setPage((p) => p + 1),
    };

    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }
    
    if (error) {
        return (
            <div className="alert alert-danger">{t('resources.errorLoadingCaseStudies', 'Error loading case studies')}: {error.message || String(error)}</div>
        );
    }

    if (!caseStudies || caseStudies.length === 0) {
        return (
            <div className="alert alert-info">{t('resources.noCaseStudies', 'No case studies available at the moment.')}</div>
        );
    }

    return (
        <>
            <div className="case-studies-list"> 
            {caseStudies.map((item) => (
                (() => {
                    const title = formatMultilingualContent(item.title, lang) || t('resources.untitled', 'Untitled');
                    const desc = formatMultilingualContent(item.description, lang) || '';
                    const challenge = formatMultilingualContent(item.challenge, lang) || '';
                    const solution = formatMultilingualContent(item.solution, lang) || '';
                    const results = formatMultilingualContent(item.results, lang) || '';
                    const cover = item.heroImage ? getImageUrlFromObject(item.heroImage) : (item.images && item.images.length > 0 ? getImageUrlFromObject(item.images[0]) : null);

                    return (
                        <article key={item._id || item.id} className="mb-4">
                        <div className="card" style={{ border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 6px 18px rgba(0,0,0,0.06)' }}>
                            {cover && (
                                <div style={{ width: '100%', height: '240px', overflow: 'hidden' }}>
                                    <img src={cover} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                                </div>
                            )}
                            <div className="card-body" style={{ padding: '18px' }}>
                                <h3 style={{ margin: 0, fontSize: '20px', color: '#213547' }}>{title}</h3>
                                {desc && <p style={{ marginTop: '8px', color: '#556', lineHeight: 1.6 }}>{truncateText(desc, 220)}</p>}
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', marginTop: '10px' }}>
                                    {challenge && (
                                        <div style={{ background: '#f8fafc', borderRadius: '8px', padding: '10px 12px' }}>
                                            <div style={{ fontWeight: 700, marginBottom: '6px', color: '#1e293b' }}>{t('resources.challenge', 'Challenge')}</div>
                                            <div style={{ color: '#556' }}>{truncateText(challenge, 200)}</div>
                                        </div>
                                    )}
                                    {solution && (
                                        <div style={{ background: '#f8fafc', borderRadius: '8px', padding: '10px 12px' }}>
                                            <div style={{ fontWeight: 700, marginBottom: '6px', color: '#1e293b' }}>{t('resources.solution', 'Solution')}</div>
                                            <div style={{ color: '#556' }}>{truncateText(solution, 200)}</div>
                                        </div>
                                    )}
                                    {results && (
                                        <div style={{ background: '#f8fafc', borderRadius: '8px', padding: '10px 12px' }}>
                                            <div style={{ fontWeight: 700, marginBottom: '6px', color: '#1e293b' }}>{t('resources.results', 'Results')}</div>
                                            <div style={{ color: '#556' }}>{truncateText(results, 200)}</div>
                                        </div>
                                    )}
                                </div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                                    {/* Chips: focus area, program, province */}
                                    {item.focusArea && (
                                        <span style={{ background: '#e8f0fe', color: '#1d4ed8', padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: 600 }}>
                                            {formatMultilingualContent(item.focusArea?.name, lang)}
                                        </span>
                                    )}
                                    {(item.focusAreas || []).map((fa) => (
                                        <span key={fa._id || fa.id || fa.name?.en} style={{ background: '#e8f0fe', color: '#1d4ed8', padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: 600 }}>
                                            {formatMultilingualContent(fa?.name, lang)}
                                        </span>
                                    ))}
                                    {item.program && (
                                        <span style={{ background: '#dcfce7', color: '#166534', padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: 600 }}>
                                            {formatMultilingualContent(item.program?.name, lang)}
                                        </span>
                                    )}
                                    {(item.provinces || []).map((pv) => (
                                        <span key={pv._id || pv.id || pv} style={{ background: '#fee2e2', color: '#b91c1c', padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: 600 }}>
                                            {typeof pv === 'string' ? pv : formatMultilingualContent(pv?.name, lang)}
                                        </span>
                                    ))}
                                </div>
                                <div style={{ marginTop: '12px', color: '#94a3b8', fontSize: '13px' }}>{item.date ? formatDate(item.date) : formatDate(item.createdAt)}</div>
                                <div style={{ marginTop: '10px' }}>
                                    <a href={`/resources/case-studies/${item._id || item.id}`} style={{ color: '#0f68bb', fontWeight: 600, textDecoration: 'none' }}>
                                        {t('resources.readMore', 'Read more')} →
                                    </a>
                                </div>
                            </div>
                        </div>
                    </article>
                    );
                })()
            ))}
            </div>
            {/* Pagination */}
            {pagination && pagination.pages > 1 && (
                <NumberedPagination
                    current={pagination.current}
                    pages={pagination.pages}
                    onPrev={() => pagination.onPrev?.()}
                    onNext={() => pagination.onNext?.()}
                    onChange={(p) => setPage(p)}
                    isRTL={['dr','ps'].includes(i18n.language)}
                />
            )}
        </>
    );
}




