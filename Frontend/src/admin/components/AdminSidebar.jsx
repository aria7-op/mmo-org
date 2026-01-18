/**
 * Admin Sidebar Component
 * Navigation sidebar for admin panel
 */

import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const AdminSidebar = ({ isOpen, currentPath, isRTL }) => {
    const location = useLocation();
    const { t } = useTranslation();

    const [aboutOpen, setAboutOpen] = useState(false);

    const menuItems = [
        {
            id: 'dashboard',
            titleKey: 'admin.dashboard',
            icon: 'fa-chart-line',
            path: '/admin',
            exact: true,
        },
        {
            id: 'news',
            titleKey: 'admin.news',
            icon: 'fa-newspaper',
            path: '/admin/news',
        },
        {
            id: 'events',
            titleKey: 'admin.events',
            icon: 'fa-calendar-alt',
            path: '/admin/events',
        },
        {
            id: 'programs',
            titleKey: 'admin.programs',
            icon: 'fa-project-diagram',
            path: '/admin/programs',
        },
        {
            id: 'focus-areas',
            titleKey: 'admin.focusAreas',
            icon: 'fa-bullseye',
            path: '/admin/focus-areas',
        },
        {
            id: 'team',
            titleKey: 'admin.team',
            icon: 'fa-users',
            path: '/admin/team',
        },
        {
            id: 'success-stories',
            titleKey: 'admin.successStories',
            icon: 'fa-star',
            path: '/admin/success-stories',
        },
        {
            id: 'case-studies',
            titleKey: 'admin.caseStudies',
            icon: 'fa-book',
            path: '/admin/case-studies',
        },
        {
            id: 'annual-reports',
            titleKey: 'admin.annualReports',
            icon: 'fa-file-pdf',
            path: '/admin/annual-reports',
        },
        {
            id: 'policies',
            titleKey: 'admin.policies',
            icon: 'fa-file-contract',
            path: '/admin/policies',
        },
        {
            id: 'rfqs',
            titleKey: 'admin.rfqs',
            icon: 'fa-clipboard-list',
            path: '/admin/rfqs',
        },
        {
            id: 'gallery',
            titleKey: 'admin.gallery',
            icon: 'fa-images',
            path: '/admin/gallery',
        },
        {
            id: 'partners',
            titleKey: 'Partners',
            icon: 'fa-handshake',
            path: '/admin/partners',
        },
        {
            id: 'projects',
            titleKey: 'Projects',
            icon: 'fa-project-diagram',
            path: '/admin/projects',
        },
        {
            id: 'faqs',
            titleKey: 'admin.faqs',
            icon: 'fa-question-circle',
            path: '/admin/faqs',
        },
        {
            id: 'contacts',
            titleKey: 'admin.contacts',
            icon: 'fa-envelope',
            path: '/admin/contacts',
        },
        {
            id: 'donations',
            titleKey: 'admin.donations',
            icon: 'fa-hand-holding-usd',
            path: '/admin/donations',
        },
        {
            id: 'volunteers',
            titleKey: 'admin.volunteers',
            icon: 'fa-user-friends',
            path: '/admin/volunteers',
        },
        {
            id: 'job-applications',
            titleKey: 'admin.jobApplications',
            icon: 'fa-briefcase',
            path: '/admin/job-applications',
        },
        {
            id: 'complaints',
            titleKey: 'admin.complaints',
            icon: 'fa-comments',
            path: '/admin/complaints',
        },
        {
            id: 'newsletter',
            titleKey: 'admin.newsletter',
            icon: 'fa-mail-bulk',
            path: '/admin/newsletter',
        },
        {
            id: 'articles',
            titleKey: 'admin.articles',
            icon: 'fa-newspaper',
            path: '/admin/articles',
        },
        {
            id: 'organization',
            titleKey: 'admin.organization',
            icon: 'fa-building',
            path: '/admin/organization',
        },
        {
            id: 'our-story',
            titleKey: 'admin.ourStory',
            icon: 'fa-book-open',
            path: '/admin/our-story',
        },
        {
            id: 'goals-objectives',
            titleKey: 'Goals & Objectives',
            icon: 'fa-target',
            path: '/admin/goals-objectives',
        },
        {
            id: 'departments',
            titleKey: 'Departments',
            icon: 'fa-sitemap',
            path: '/admin/departments',
        },
        {
            id: 'strategic-partnerships',
            titleKey: 'Strategic Partnerships',
            icon: 'fa-handshake-alt',
            path: '/admin/strategic-partnerships',
        },
        {
            id: 'coverage-area',
            titleKey: 'Coverage Area',
            icon: 'fa-globe-asia',
            path: '/admin/coverage-area',
        },
        {
            id: 'about-content',
            titleKey: 'admin.aboutContent',
            icon: 'fa-info-circle',
            path: '/admin/about-content',
        },
        {
            id: 'welcome-section',
            titleKey: 'Welcome Section',
            icon: 'fa-home',
            path: '/admin/welcome-section',
        },
        {
            id: 'mission-vision',
            titleKey: 'admin.missionVision',
            icon: 'fa-bullseye',
            path: '/admin/mission-vision',
        },
        {
            id: 'stakeholders',
            titleKey: 'admin.stakeholders',
            icon: 'fa-handshake',
            path: '/admin/stakeholders',
        },
        {
            id: 'competencies',
            titleKey: 'admin.competencies',
            icon: 'fa-award',
            path: '/admin/competencies',
        },
        {
            id: 'page-settings',
            titleKey: 'Page Settings',
            icon: 'fa-sliders-h',
            path: '/admin/page-settings',
        },
        {
            id: 'settings',
            titleKey: 'admin.settings',
            icon: 'fa-cog',
            path: '/admin/settings',
        },
    ];

    const isActive = (path, exact = false) => {
        if (exact) {
            return location.pathname === path;
        }
        return location.pathname.startsWith(path);
    };

    if (!isOpen) {
        return (
            <div
                className={`admin-sidebar collapsed ${isRTL ? 'rtl-direction' : ''}`}
                style={{
                    width: '70px',
                    position: 'fixed',
                    [isRTL ? 'right' : 'left']: 0,
                    top: 0,
                    height: '100vh',
                    backgroundColor: '#2c3e50',
                    color: '#fff',
                    paddingTop: '60px',
                    transition: 'width 0.3s',
                    zIndex: 1000,
                    overflow: 'hidden',
                    direction: isRTL ? 'rtl' : 'ltr',
                }}
            >
                {menuItems.map(item => (
                    <Link
                        key={item.id}
                        to={item.path}
                        className={`sidebar-item ${isActive(item.path, item.exact) ? 'active' : ''}`}
                        title={t(item.titleKey)}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            padding: '15px',
                            color: '#ecf0f1',
                            textDecoration: 'none',
                            borderBottom: '1px solid #34495e',
                            transition: 'background-color 0.3s',
                        }}
                    >
                        <i className={`fas ${item.icon}`} style={{ fontSize: '20px', margin: '0 auto' }}></i>
                    </Link>
                ))}
            </div>
        );
    }

    return (
        <div
            className={`admin-sidebar ${isRTL ? 'rtl-direction' : ''}`}
            style={{
                width: '250px',
                position: 'fixed',
                [isRTL ? 'right' : 'left']: 0,
                top: 0,
                height: '100vh',
                backgroundColor: '#2c3e50',
                color: '#fff',
                paddingTop: '60px',
                transition: 'width 0.3s',
                zIndex: 1000,
                overflowY: 'auto',
                direction: isRTL ? 'rtl' : 'ltr',
            }}
        >
            <div className="sidebar-header" style={{ padding: '10px 20px', borderBottom: '2px solid #34495e', marginTop: '10px' }}>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'flex-start' }}>
                    {isRTL ? (
                        <>
                            <i className="fas fa-shield-alt" style={{ color: '#0f68bb' }}></i>
                            <span>MMO Admin</span>
                        </>
                    ) : (
                        <>
                            <i className="fas fa-shield-alt" style={{ color: '#0f68bb' }}></i>
                            <span>MMO Admin</span>
                        </>
                    )}
                </h3>
            </div>
            <nav className="sidebar-nav">
                {/* All menus except About-grouped ones */}
                {menuItems
                    .filter(item => !['our-story', 'goals-objectives', 'departments', 'strategic-partnerships', 'coverage-area', 'about-content', 'mission-vision', 'organization', 'team'].includes(item.id))
                    .map(item => (
                        <Link
                            key={item.id}
                            to={item.path}
                            className={`sidebar-item ${isActive(item.path, item.exact) ? 'active' : ''}`}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                padding: '15px 20px',
                                color: '#ecf0f1',
                                textDecoration: 'none',
                                borderBottom: '1px solid #34495e',
                                transition: 'background-color 0.3s',
                                backgroundColor: isActive(item.path, item.exact) ? '#3498db' : 'transparent',
                                justifyContent: 'flex-start',
                            }}
                            onMouseEnter={(e) => {
                                if (!isActive(item.path, item.exact)) {
                                    e.currentTarget.style.backgroundColor = '#34495e';
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (!isActive(item.path, item.exact)) {
                                    e.currentTarget.style.backgroundColor = 'transparent';
                                }
                            }}
                        >
                            {isRTL ? (
                                <>
                                    <i className={`fas ${item.icon}`} style={{ fontSize: '18px', width: '20px', marginLeft: '6px' }}></i>
                                    <span style={{ flex: 1, textAlign: 'right' }}>{t(item.titleKey)}</span>
                                </>
                            ) : (
                                <>
                                    <i className={`fas ${item.icon}`} style={{ fontSize: '18px', width: '20px', marginRight: '6px' }}></i>
                                    <span style={{ flex: 1 }}>{t(item.titleKey)}</span>
                                </>
                            )}
                        </Link>
                    ))}

                {/* About Us grouped menu */}
                <div
                    className={`sidebar-item`}
                    style={{
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        padding: '15px 20px',
                        color: '#ecf0f1',
                        borderBottom: '1px solid #34495e',
                        justifyContent: isRTL ? 'flex-end' : 'flex-start',
                        gap: 8,
                    }}
                    onClick={() => setAboutOpen(v => !v)}
                >
                    {isRTL ? (
                        <>
                            <i className={`fas fa-chevron-${aboutOpen ? 'down' : 'left'}`} style={{ width: 20 }}></i>
                            <span style={{ flex: 1, textAlign: 'right' }}>{t('admin.aboutUs', 'About Us')}</span>
                            <i className="fas fa-info-circle" style={{ fontSize: 18, width: 20, marginLeft: 6 }}></i>
                        </>
                    ) : (
                        <>
                            <i className="fas fa-info-circle" style={{ fontSize: 18, width: 20, marginRight: 6 }}></i>
                            <span style={{ flex: 1 }}>{t('admin.aboutUs', 'About Us')}</span>
                            <i className={`fas fa-chevron-${aboutOpen ? 'down' : 'right'}`} style={{ width: 20 }}></i>
                        </>
                    )}
                </div>
                {aboutOpen && (
                    <div style={{ background: '#263646' }}>
                        {[
                            { id: 'our-story', titleKey: 'admin.ourStory', icon: 'fa-book-open', path: '/admin/our-story' },
                            { id: 'goals-objectives', titleKey: 'Goals & Objectives', icon: 'fa-target', path: '/admin/goals-objectives' },
                            { id: 'departments', titleKey: 'Departments', icon: 'fa-sitemap', path: '/admin/departments' },
                            { id: 'strategic-partnerships', titleKey: 'Strategic Partnerships', icon: 'fa-handshake-alt', path: '/admin/strategic-partnerships' },
                            { id: 'coverage-area', titleKey: 'Coverage Area', icon: 'fa-globe-asia', path: '/admin/coverage-area' },
                            { id: 'about-content', titleKey: 'admin.aboutContent', icon: 'fa-info-circle', path: '/admin/about-content' },
                            { id: 'mission-vision', titleKey: 'admin.missionVision', icon: 'fa-bullseye', path: '/admin/mission-vision' },
                            { id: 'organization', titleKey: 'admin.organization', icon: 'fa-building', path: '/admin/organization' },
                            { id: 'team', titleKey: 'admin.team', icon: 'fa-users', path: '/admin/team' },
                        ].map(item => (
                            <Link
                                key={item.id}
                                to={item.path}
                                className={`sidebar-item ${isActive(item.path, item.exact) ? 'active' : ''}`}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    padding: '12px 36px',
                                    color: '#ecf0f1',
                                    textDecoration: 'none',
                                    borderBottom: '1px solid #34495e',
                                    transition: 'background-color 0.3s',
                                    backgroundColor: isActive(item.path, item.exact) ? '#3498db' : 'transparent',
                                    justifyContent: 'flex-start',
                                }}
                            >
                                {isRTL ? (
                                    <>
                                        <i className={`fas ${item.icon}`} style={{ fontSize: '16px', width: '20px', marginLeft: '6px' }}></i>
                                        <span style={{ flex: 1, textAlign: 'right' }}>{t(item.titleKey)}</span>
                                    </>
                                ) : (
                                    <>
                                        <i className={`fas ${item.icon}`} style={{ fontSize: '16px', width: '20px', marginRight: '6px' }}></i>
                                        <span style={{ flex: 1 }}>{t(item.titleKey)}</span>
                                    </>
                                )}
                            </Link>
                        ))}
                    </div>
                )}
            </nav>
        </div>
    );
};

export default AdminSidebar;

