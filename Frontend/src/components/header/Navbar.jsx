import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getMenuConfig } from '../../config/menu.config';
import { useFocusAreas } from '../../hooks/useFocusAreas';
import SlugGenerator from '../common/SlugGenerator';
import { formatMultilingualContent } from '../../utils/apiUtils';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from '../common/LanguageSwitcher';
import { API_BASE_URL, API_ENDPOINTS } from '../../config/api.config';

// Responsive styles
const responsiveStyles = `
  @media (max-width: 991px) {
    .desktop-nav {
      display: none !important;
    }
    .mobile-nav {
      display: flex !important;
    }
  }
  
  @media (min-width: 992px) {
    .desktop-nav {
      display: flex !important;
    }
    .mobile-nav {
      display: none !important;
    }
  }
`;

const styles = {
    navbar: {
        backgroundColor: '#0A4F9D',
        borderBottom: '1px solid #3b82f6',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif",
        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
    },
    navbarContainer: {
        width: '100%',
        margin: '0 auto',
        padding: '0 15px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '80px',
    },
    navbarLogo: {
        margin: 0,
        padding: 0,
    },
    logoText: {
        fontSize: '24px',
        fontWeight: 700,
        color: '#ffffff',
        textDecoration: 'none',
        letterSpacing: '0.5px',
        transition: 'color 0.3s ease',
    },
    navMenu: {
        display: 'flex',
        listStyle: 'none',
        margin: 0,
        padding: 0,
        gap: '35px',
        flex: '1',
        justifyContent: 'center',
        alignItems: 'center',
        flexWrap: 'nowrap',
        minWidth: '0',
    },
    navItem: {
        position: 'relative',
    },
    navLink: {
        textDecoration: 'none',
        color: '#ffffff',
        fontWeight: 600,
        fontSize: '15px',
        letterSpacing: '0.3px',
        padding: '8px 0',
        border: 'none',
        background: 'none',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '5px',
        transition: 'all 0.3s ease',
        textTransform: 'uppercase',
        position: 'relative',
    },
    dropdownMenu: {
        position: 'fixed',
        top: '185px',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '100%',
        backgroundColor: '#ffffff',
        borderBottom: '2px solid #0f68bb',
        padding: '40px 60px',
        marginTop: '0',
        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.15)',
        opacity: 0,
        visibility: 'hidden',
        transition: 'all 0.3s ease',
        display: 'grid',
        gridAutoFlow: 'column',
        gridAutoColumns: 'auto',
        alignItems: 'flex-start',
        justifyContent: 'center',
        gap: '40px',
        zIndex: 9999,
        textAlign: 'left',
    },
    dropdownMenuVisible: {
        opacity: 1,
        visibility: 'visible',
        pointerEvents: 'auto',
    },
    dropdownSection: {
        display: 'flex',
        flexDirection: 'column',
        gap: '2px',
        width: '100%',
        minWidth: '220px',
        fontSize: '14px',
        marginBottom: '0',
        padding: '0',
        break: 'avoid',
    },
    dropdownImage: {
        width: '200px',
        height: 'auto',
        backgroundColor: '#f8f9fa',
        borderRadius: '8px',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: '0',
    },
    dropdownImageImg: {
        width: '100%',
        height: '100%',
        objectFit: 'cover',
    },
    dropdownTitle: {
        margin: '0 0 12px 0',
        fontSize: '16px',
        fontWeight: '700',
        color: '#0f68bb',
        letterSpacing: '0.4px',
        textTransform: 'uppercase',
        borderBottom: '2px solid #0f68bb',
        paddingBottom: '8px',
        display: 'block',
        width: '100%',
    },
    dropdownDesc: {
        margin: '0 0 16px 0',
        fontSize: '12px',
        color: '#6b7280',
        lineHeight: 1.5,
        fontWeight: '400',
        width: '100%',
    },
    dropdownLink: {
        display: 'block',
        padding: '4px 12px',
        color: '#374151',
        textDecoration: 'none',
        fontSize: '13px',
        fontWeight: '500',
        transition: 'all 0.2s ease',
        position: 'relative',
        lineHeight: '1.4',
        borderRadius: '6px',
        border: '1px solid transparent',
        marginBottom: '2px',
    },
    navbarRight: {
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        marginLeft: '30px',
    },
    socialLinks: {
        display: 'flex',
        gap: '12px',
    },
    socialIcon: {
        width: '32px',
        height: '32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '50%',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        color: '#ffffff',
        textDecoration: 'none',
        fontWeight: 'bold',
        fontSize: '13px',
        transition: 'all 0.3s ease',
        border: '1px solid #ffffff',
    },
    donateBtn: {
        backgroundColor: 'transparent',
        color: '#ffffff',
        border: '2px solid #ffffff',
        padding: '10px 24px',
        borderRadius: '40px',
        fontWeight: 700,
        fontSize: '12px',
        letterSpacing: '0.5px',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        textTransform: 'uppercase',
    },
};

export function Navbar() {
    const { t, i18n } = useTranslation();
    const { focusAreas } = useFocusAreas();
    const navigate = useNavigate();
    const [activeDropdown, setActiveDropdown] = useState(null);
    const [organizationData, setOrganizationData] = useState(null);
    const [aboutData, setAboutData] = useState(null);
    const [loadingOrg, setLoadingOrg] = useState(true);
    const timeoutRef = useRef(null);

    // Fetch organization data for About Us dropdown
    useEffect(() => {
        const fetchOrganizationData = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.ABOUT}`);
                const data = await response.json();
                setOrganizationData(data);
                setAboutData(data);
            } catch (error) {
                console.error('Error fetching organization data:', error);
            } finally {
                setLoadingOrg(false);
            }
        };

        fetchOrganizationData();
    }, []);

    const handleDonateClick = () => {
        navigate('/donation');
    };

    const baseItems = getMenuConfig(t);

    // Build focus area links dynamically for the What We Do dropdown
    const faPriority = ['education','wash','nutrition','livelihood','gbv-protection','food-security','agriculture'];
    const faPriorityMap = faPriority.reduce((acc, s, idx) => { acc[s] = idx; return acc; }, {});
    const faLinks = (focusAreas || []).map(fa => {
        const lang = i18n.language;
        const name = formatMultilingualContent(fa?.name, lang) || 'Focus Area';
        const slug = (fa?.slug && fa.slug.trim()) || SlugGenerator({ text: fa?.name?.en || name });
        return { 
            label: name, 
            path: `/what-we-do/focus-areas/${slug}`, 
            _slug: slug
        };
    }).sort((a,b) => {
        const ap = faPriorityMap[a._slug] ?? 999;
        const bp = faPriorityMap[b._slug] ?? 999;
        if (ap !== bp) return ap - bp;
        return a.label.localeCompare(b.label);
    });

    const navItems = baseItems.map(item => {
        let children = item.children || [];
        
        if (item.path === '/what-we-do') {
            // For What We Do menu, dynamically populate FOCUS AREAS with focus areas + geographic coverage
            const updatedChildren = [];
            children.forEach(child => {
                if (child.isCategory && child.label === 'FOCUS AREAS') {
                    // Add focus areas dynamically
                    const focusAreaChildren = faLinks.map(fa => ({
                        label: fa.label,
                        path: fa.path
                    }));
                    // Add geographic coverage
                    focusAreaChildren.push({ 
                        label: t('navigation.submenu.workIn15Provinces'), 
                        path: '/what-we-do/geographic-coverage' 
                    });
                    
                    updatedChildren.push({
                        label: child.label,
                        path: child.path,
                        isCategory: child.isCategory,
                        children: focusAreaChildren
                    });
                } else {
                    updatedChildren.push(child);
                }
            });
            children = updatedChildren;
        } else if (item.path === '/programs/sitc') {
            // Ensure Emergency Response is included in Programs dropdown
            children = [
                { label: t('navigation.submenu.stayInAfghanistan'), path: '/programs/stay-in-afghanistan' },
                { label: t('navigation.submenu.emergencyResponse', 'Emergency Response'), path: '/programs/emergency-response' },
            ];
        }

        // Flatten nested structure for dropdown rendering
        const flattenedChildren = [];
        if (children && children.length) {
            children.forEach(child => {
                if (child.isCategory && child.children) {
                    // Add category as a section title
                    flattenedChildren.push({
                        label: child.label,
                        href: null,
                        isCategory: true
                    });
                    // Add category children
                    child.children.forEach(subChild => {
                        flattenedChildren.push({
                            label: subChild.label,
                            href: subChild.path
                        });
                    });
                } else {
                    // Add regular menu item
                    flattenedChildren.push({
                        label: child.label,
                        href: child.path
                    });
                }
            });
        }

        const sections = [];
        if (flattenedChildren && flattenedChildren.length) {
            // For About menu, use special layout with categories in columns
            if (item.path === '/about') {
                // Group by categories and create separate sections
                const categories = [];
                let currentCategory = null;
                
                flattenedChildren.forEach(child => {
                    if (child.isCategory) {
                        if (currentCategory) {
                            categories.push(currentCategory);
                        }
                        currentCategory = {
                            title: child.label,
                            links: []
                        };
                    } else if (currentCategory) {
                        currentCategory.links.push(child);
                    }
                });
                
                if (currentCategory) {
                    categories.push(currentCategory);
                }
                
                // Create sections for each category
                categories.forEach(category => {
                    sections.push({
                        title: category.title,
                        links: category.links
                    });
                });
            } else {
                // For other menus, group by categories and create separate sections
                const categories = [];
                let currentCategory = null;

                flattenedChildren.forEach(child => {
                    if (child.isCategory) {
                        if (currentCategory) {
                            categories.push(currentCategory);
                        }
                        currentCategory = {
                            title: child.label,
                            links: []
                        };
                    } else if (currentCategory) {
                        currentCategory.links.push(child);
                    } else {
                        // If no category yet, add to default section
                        if (!categories[0]) {
                            categories[0] = { title: null, links: [] };
                        }
                        categories[0].links.push(child);
                    }
                });

                if (currentCategory) {
                    categories.push(currentCategory);
                }

                // Create sections for each category
                categories.forEach(category => {
                    sections.push({
                        title: category.title,
                        links: category.links
                    });
                });
            }
        }

        // Create a simple ID for dropdown using the menu label (consistent regardless of encryption)
        const dropdownId = item.label.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

        const result = {
            label: item.label,
            href: item.path,
            dropdown: children && children.length ? {
                id: dropdownId,
                sections: sections,
                image: item.image,
                description: item.path === '/about' ? 
                    `Mission Mind Organization (MMO) is a dedicated NGO working relentlessly in Afghanistan since 2021. Our mission is to transform lives through sustainable interventions in education, health, and economic development.` 
                    : item.description
            } : undefined
        };
        
        return result;
    });

    /* const navItems = [
        {
            label: t('navigation.about'),
            href: '/about',
            dropdown: {
                id: 'about',
                sections: [
                    {
                        title: null,
                        links: [
                            { label: t('navigation.submenu.aboutMMO'), href: '/about' },
                            { label: t('navigation.submenu.missionVisionStory'), href: '/about/mission-vision' },
                            { label: t('navigation.submenu.organizationProfile'), href: '/about/organization-profile' },
                        ],
                    },
                    {
                        title: null,
                        links: [
                            { label: t('navigation.submenu.strategicUnits'), href: '/about/strategic-units' },
                            { label: t('navigation.submenu.boardDirectorsExecutiveTeam'), href: '/about/board-directors' },
                            { label: t('navigation.submenu.organizationalStructure'), href: '/about/organizational-structure' },
                        ],
                    },
                ],
                image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQE7U6wRG44ggphkUBKSCv9FW33JOAe15R1rw&s',
            },
        },
        {
            label: t('navigation.whatWeDo'),
            href: '/what-we-do',
            dropdown: {
                id: 'what-we-do',
                sections: [
                    {
                        title: null,
                        links: [
                            { label: t('navigation.submenu.focusAreas'), href: '/what-we-do/focus-areas' },
                            { label: t('navigation.submenu.workIn15Provinces'), href: '/what-we-do/geographic-coverage' },
                        ],
                    },
                ],
                image: 'https://www.unicefusa.org/sites/default/files/styles/large/public/UN0694154_0.jpg.webp?itok=jE416piJ',
            },
        },
        {
            label: t('navigation.programs'),
            href: '/programs/sitc',
            dropdown: {
                id: 'programs',
                sections: [
                    {
                        title: null,
                        links: [
                            { label: t('navigation.submenu.sitc'), href: '/programs/sitc' },
                            { label: t('navigation.submenu.taaban'), href: '/programs/taaban' },
                            { label: t('navigation.submenu.stayInAfghanistan'), href: '/programs/stay-in-afghanistan' },
                        ],
                    },
                ],
                image: 'https://en.radiozamaneh.com/wp-content/uploads/2025/09/shutterstock_1779012608-1000x570.jpg',
            },
        },
        {
            label: t('navigation.resources'),
            href: '/resources',
            dropdown: {
                id: 'resources',
                sections: [
                    {
                        title: null,
                        links: [
                            { label: t('navigation.submenu.newsEvents'), href: '/resources/news-events' },
                            { label: t('navigation.submenu.reportsPublications'), href: '/resources/reports' },
                            { label: t('navigation.submenu.policies'), href: '/resources/policies' },
                        ],
                    },
                    {
                        title: null,
                        links: [
                            { label: t('navigation.submenu.rfqRfp'), href: '/resources/rfq-rfp' },
                            { label: t('navigation.submenu.jobs', 'Jobs'), href: '/resources/jobs' },
                            { label: t('navigation.submenu.gallery'), href: '/gallery-full' },
                        ],
                    },
                    {
                        title: null,
                        links: [
                            { label: t('navigation.submenu.annualReports'), href: '/resources/annual-reports' },
                            { label: t('navigation.submenu.successStories'), href: '/resources/success-stories' },
                            { label: t('navigation.submenu.caseStudies'), href: '/resources/case-studies' },
                        ],
                    },
                    {
                        title: null,
                        links: [
                            { label: t('navigation.submenu.volunteerSection'), href: '/volunteer' },
                        ],
                    },
                ],
                image: 'https://en.radiozamaneh.com/wp-content/uploads/2025/09/shutterstock_1779012608-1000x570.jpg',
            },
        },
        {
            label: t('navigation.additionalSections'),
            href: '/complaints-feedback',
            dropdown: {
                id: 'additional',
                sections: [
                    {
                        title: null,
                        links: [
                            { label: t('navigation.submenu.complaintsFeedback'), href: '/complaints-feedback' },
                            { label: t('navigation.submenu.ethicsCompliance'), href: '/ethics-compliance' },
                            { label: t('navigation.submenu.termsOfUse'), href: '/terms-of-use' },
                        ],
                    },
                    {
                        title: null,
                        links: [
                            { label: t('navigation.submenu.privacyPolicy'), href: '/privacy-policy' },
                            { label: t('navigation.submenu.cookiesSettings'), href: '/cookies-settings' },
                        ],
                    },
                ],
                image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQE7U6wRG44ggphkUBKSCv9FW33JOAe15R1rw&s',
            },
        },
        {
            label: t('navigation.contact'),
            href: '/contact',
        },
    ]; */

    const handleDropdownMouseEnter = (dropdownId) => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
        setActiveDropdown(dropdownId);
    };

    const handleDropdownMouseLeave = () => {
        timeoutRef.current = setTimeout(() => {
            setActiveDropdown(null);
        }, 300); // Increased delay to prevent accidental closing
    };

    const handleOutsideClick = (e) => {
        if (!e.target.closest('nav') && activeDropdown) {
            setActiveDropdown(null);
        }
    };

    useEffect(() => {
        document.addEventListener('click', handleOutsideClick);
        
        // Add scroll event listener to hide dropdown on scroll
        const handleScroll = () => {
            if (activeDropdown) {
                setActiveDropdown(null);
            }
        };
        
        document.addEventListener('scroll', handleScroll);
        
        return () => {
            document.removeEventListener('click', handleOutsideClick);
            document.removeEventListener('scroll', handleScroll);
        };
    }, [activeDropdown]);

    return (
        <>
            <style>{responsiveStyles}</style>
            <nav style={styles.navbar}>
                <div style={styles.navbarContainer}>
                    {/* Single centered container with all elements */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '30px',
                        justifyContent: 'center'
                    }}>
                        {/* Logo */}
                        <div style={{ flex: '0 0 auto' }}>
                            <Link to="/" style={{
                                ...styles.navbarLogo,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <span style={{
                                    fontSize: '20px',
                                    fontWeight: '700',
                                    color: '#ffffff',
                                    letterSpacing: '0.5px'
                                }}></span>
                            </Link>
                        </div>
                        
                        {/* Navigation Menu */}
                        <ul className="desktop-nav" style={{
                            ...styles.navMenu,
                            flex: '0 0 auto',
                            justifyContent: 'center'
                        }}>
                            {/* Home Icon - First Menu Item */}
                            <li style={styles.navItem}>
                                <Link to='/' style={styles.navLink}>
                                    <i className="fas fa-home" style={{
                                        fontSize: '16px'
                                    }}></i>
                                </Link>
                            </li>
                            {navItems.map((item) => (
                                <li
                                    key={item.label}
                                    style={styles.navItem}
                                    onMouseEnter={() => item.dropdown && handleDropdownMouseEnter(item.dropdown.id)}
                                    onMouseLeave={handleDropdownMouseLeave}
                                >
                                    {item.dropdown ? (
                                        <>
                                            <button
                                                style={{
                                                    ...styles.navLink,
                                                    cursor: 'pointer',
                                                    background: 'none',
                                                    border: 'none'
                                                }}
                                            >
                                                {item.label}
                                            </button>
                                            {/* Dropdown inside nav item */}
                                            <div
                                                style={{
                                                    ...styles.dropdownMenu,
                                                    ...(activeDropdown === item.dropdown.id ? { ...styles.dropdownMenuVisible, pointerEvents: 'auto' } : {})
                                                }}
                                                onMouseEnter={() => handleDropdownMouseEnter(item.dropdown.id)}
                                                onMouseLeave={handleDropdownMouseLeave}
                                            >
                                                {item.dropdown.description && (
                                                    <div style={{
                                                        width: '400px',
                                                        paddingRight: '40px',
                                                        borderRight: '1px solid #e5e7eb',
                                                        marginRight: '40px',
                                                        flexShrink: '0'
                                                    }}>
                                                        <p style={{
                                                            margin: 0,
                                                            fontSize: '14px',
                                                            color: '#374151',
                                                            lineHeight: 1.6,
                                                            fontStyle: 'italic'
                                                        }}>
                                                            {formatMultilingualContent(item.dropdown.description, i18n.language)}
                                                        </p>
                                                    </div>
                                                )}
                                                {item.dropdown.sections.map((section, idx) => (
                                                    <div key={idx} style={styles.dropdownSection}>
                                                        {section.title && (
                                                            <div style={{
                                                                padding: '8px 12px 4px 12px',
                                                                fontWeight: '700',
                                                                color: '#0f68bb',
                                                                fontSize: '14px',
                                                                textTransform: 'uppercase',
                                                                letterSpacing: '0.5px',
                                                                borderBottom: '1px solid #e5e7eb',
                                                                marginBottom: '4px',
                                                                cursor: 'default'
                                                            }}>
                                                                {section.title}
                                                            </div>
                                                        )}
                                                        {section.description && <p style={styles.dropdownDesc}>{formatMultilingualContent(section.description)}</p>}
                                                        {section.links && section.links.map((link) => {
                                                            if (link.isCategory) {
                                                                // Render category as bold, non-clickable header (fallback for non-About menus)
                                                                return (
                                                                    <div key={link.label} style={{
                                                                        padding: '8px 12px 4px 12px',
                                                                        fontWeight: '700',
                                                                        color: '#0f68bb',
                                                                        fontSize: '14px',
                                                                        textTransform: 'uppercase',
                                                                        letterSpacing: '0.5px',
                                                                        borderBottom: '1px solid #e5e7eb',
                                                                        marginBottom: '4px',
                                                                        cursor: 'default'
                                                                    }}>
                                                                        {link.label}
                                                                    </div>
                                                                );
                                                            } else {
                                                                // Render regular menu item
                                                                return (
                                                                    <Link 
                                                                        key={link.href} 
                                                                        to={link.href} 
                                                                        style={{
                                                                            ...styles.dropdownLink,
                                                                            display: 'block',
                                                                            marginBottom: '1px'
                                                                        }}
                                                                        onMouseEnter={(e) => {
                                                                            e.target.style.backgroundColor = '#f0f9ff';
                                                                            e.target.style.borderColor = '#0f68bb';
                                                                            e.target.style.transform = 'translateX(4px)';
                                                                        }}
                                                                        onMouseLeave={(e) => {
                                                                            e.target.style.backgroundColor = 'transparent';
                                                                            e.target.style.borderColor = 'transparent';
                                                                            e.target.style.transform = 'translateX(0)';
                                                                        }}
                                                                    >
                                                                        <i className="fas fa-chevron-right" style={{ fontSize: '10px', marginRight: '8px', color: '#0f68bb' }}></i>
                                                                        {link.label}
                                                                    </Link>
                                                                );
                                                            }
                                                        })}
                                                    </div>
                                                ))}
                                                {item.dropdown.image && (
                                                    <div style={styles.dropdownImage}>
                                                        <img src={item.dropdown.image} alt={item.label} style={styles.dropdownImageImg} />
                                                        <div style={{
                                                            marginTop: '12px',
                                                            padding: '8px',
                                                            textAlign: 'center',
                                                            fontSize: '12px',
                                                            color: '#6b7280',
                                                            fontStyle: 'italic',
                                                            lineHeight: '1.4'
                                                        }}>
                                                            Providing schools, learning materials, and literacy programs to children and families to ensure every child has the opportunity to learn.
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </>
                                    ) : (
                                        <Link to={item.href} style={styles.navLink}>{item.label}</Link>
                                    )}
                                </li>
                            ))}
                        </ul>
                        
                        {/* Right side - Donate & Language */}
                        <div style={{
                            ...styles.navbarRight,
                            gap: '12px',
                            flex: '0 0 auto'
                        }}>
                            <button
                                onClick={handleDonateClick}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    background: 'linear-gradient(135deg, #f5b51e 0%, #f5a500 100%)',
                                    color: '#fff',
                                    border: 'none',
                                    padding: '8px 16px',
                                    borderRadius: '20px',
                                    cursor: 'pointer',
                                    fontSize: '12px',
                                    fontWeight: '700',
                                    transition: 'all 0.3s ease',
                                    boxShadow: '0 2px 8px rgba(245, 181, 30, 0.4)',
                                    letterSpacing: '0.5px'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.background = 'linear-gradient(135deg, #f5a500 0%, #f59000 100%)';
                                    e.currentTarget.style.transform = 'translateY(-1px)';
                                    e.currentTarget.style.boxShadow = '0 4px 15px rgba(245, 181, 30, 0.5)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.background = 'linear-gradient(135deg, #f5b51e 0%, #f5a500 100%)';
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(245, 181, 30, 0.4)';
                                }}
                            >
                                <i className="fas fa-hand-holding-heart" style={{ 
                                    fontSize: '12px'
                                }}></i>
                                <span>{t('common.donate')}</span>
                            </button>
                            <LanguageSwitcher />
                        </div>
                    </div>
                </div>
            </nav>
        </>
    );
}
