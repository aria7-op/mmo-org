import { useState, useRef } from 'react';
import { formatMultilingualContent } from '../../utils/apiUtils';
import { useTranslation } from 'react-i18next';

const styles = {
    navbar: {
        backgroundColor: '#0A4F9D',
        borderBottom: '1px solid #3b82f6',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif",
    },
    navbarContainer: {
        maxWidth: '1000px',
        margin: '0 auto',
        padding: '0 40px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '50px',
    },
    navbarLogo: {
        margin: 0,
        padding: 0,
    },
    logoText: {
        fontSize: '22px',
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
        gap: '40px',
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    navItem: {
        position: 'relative',
    },
    navLink: {
        textDecoration: 'none',
        color: '#ffffff',
        fontWeight: 700,
        fontSize: '14px',
        letterSpacing: '0.3px',
        padding: '8px 0',
        border: 'none',
        background: 'none',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        transition: 'all 0.3s ease',
        textTransform: 'uppercase',
    },
    dropdownMenu: {
        position: 'fixed',
        top: '150px',
        left: 0,
        width: '100%',
        backgroundColor: '#eeeeee',
        border: 'none',
        padding: '35px 30px 30px 30px',
        marginTop: 0,
        boxShadow: 'none',
        opacity: 0,
        visibility: 'hidden',
        transform: 'translateY(0)',
        transition: 'all 0.3s ease',
        pointerEvents: 'none',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'center',
        gap: '30px',
        zIndex: 200,
    },
    dropdownMenuVisible: {
        opacity: 1,
        visibility: 'visible',
        transform: 'translateY(0)',
        pointerEvents: 'auto',
    },
    dropdownSection: {
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        width: '100%',
        maxWidth: '300px',
        fontSize: '14px',
    },
    dropdownImage: {
        width: '200px',
        height: '200px',
        backgroundColor: '#ffffff',
        borderRadius: '8px',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    dropdownImageImg: {
        width: '100%',
        height: '100%',
        objectFit: 'cover',
    },
    dropdownTitle: {
        margin: 0,
        fontSize: '15px',
        fontWeight: 900,
        color: '#0864d4',
        letterSpacing: '0.4px',
        textTransform: 'uppercase',
    },
    dropdownDesc: {
        margin: 0,
        fontSize: '12px',
        color: '#666666',
        lineHeight: 1.6,
        fontWeight: 400,
        width: '100%',
    },
    dropdownLink: {
        display: 'inline-block',
        padding: '8px 0',
        color: '#555555',
        textDecoration: 'none',
        fontSize: '12px',
        fontWeight: 500,
        transition: 'all 0.3s ease',
        position: 'relative',
    },
    navbarRight: {
        display: 'flex',
        alignItems: 'center',
        gap: '30px',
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
    const { t } = useTranslation();
    const [activeDropdown, setActiveDropdown] = useState(null);
    const timeoutRef = useRef(null);

    const navItems = [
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
    ];

    const handleDropdownHover = (dropdownId) => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
        setActiveDropdown(dropdownId);
    };

    const handleDropdownLeave = () => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(() => {
            setActiveDropdown(null);
        }, 150);
    };

    return (
        <nav style={styles.navbar}>
            <div style={styles.navbarContainer}>
                
                {/* Navigation Menu */}
                <ul style={styles.navMenu}>
                    {navItems.map((item) => (
                        <li
                            key={item.label}
                            style={styles.navItem}
                            onMouseEnter={() => item.dropdown && handleDropdownHover(item.dropdown.id)}
                            onMouseLeave={handleDropdownLeave}
                        >
                            <a href={item.href} style={styles.navLink}>{item.label}</a>

                            {/* Dropdown Menu */}
                            {item.dropdown && (
                                <div
                                    style={{
                                        ...styles.dropdownMenu,
                                        ...(activeDropdown === item.dropdown.id ? { ...styles.dropdownMenuVisible, pointerEvents: 'auto' } : {}),
                                    }}
                                    onMouseEnter={() => handleDropdownHover(item.dropdown.id)}
                                    onMouseLeave={handleDropdownLeave}
                                >
                                    {item.dropdown.sections.map((section, idx) => (
                                        <div key={idx} style={styles.dropdownSection}>
                                            {section.title && <h4 style={styles.dropdownTitle}>{formatMultilingualContent(section.title)}</h4>}
                                            {section.description && <p style={styles.dropdownDesc}>{formatMultilingualContent(section.description)}</p>}
                                            {section.links && section.links.map((link) => (
                                                <a key={link.href} href={link.href} style={styles.dropdownLink}>{link.label}</a>
                                            ))}
                                        </div>
                                    ))}
                                    {item.dropdown.image && (
                                        <div style={styles.dropdownImage}>
                                            <img src={item.dropdown.image} alt={item.label} style={styles.dropdownImageImg} />
                                        </div>
                                    )}
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            </div>
        </nav>
    );
}
