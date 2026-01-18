import React from 'react';
import { Link } from 'react-router-dom';
import { getMenuConfig } from '../../config/menu.config';
import { useFocusAreas } from '../../hooks/useFocusAreas';
import { formatMultilingualContent } from '../../utils/apiUtils';
import SlugGenerator from '../common/SlugGenerator';
import { useTranslation } from 'react-i18next';

const MainMenu = () => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    const { focusAreas } = useFocusAreas();
    const lang = i18n.language;
    
    const menu = getMenuConfig(t);
    
    // Build dynamic Focus Areas submenu - show all Focus Areas
    const visibleAreas = (focusAreas || []);
    
    const focusAreaLinks = visibleAreas.map((fa) => {
        const name = formatMultilingualContent(fa?.name, lang) || 'Focus Area';
        const slug = (fa?.slug && fa.slug.trim()) || SlugGenerator({ text: fa?.name?.en || name });
        const visibleInMenu = typeof fa?.visibleInMenu === 'boolean' ? fa.visibleInMenu : undefined;
        return { name, slug, visibleInMenu };
    });

    // Show every focus area in the dropdown (ignore visibility flags)
    const visibleLinks = focusAreaLinks;

    // Sort: Priority first, then alphabetical by name
    const priorityOrder = ['education','wash','nutrition','livelihood','gbv-protection','food-security','agriculture'];
    const priorityMap = priorityOrder.reduce((acc, slug, idx) => { acc[slug] = idx; return acc; }, {});

    const sortedVisibleLinks = [...visibleLinks].sort((a, b) => {
        const ap = priorityMap[a.slug] ?? 999;
        const bp = priorityMap[b.slug] ?? 999;
        if (ap !== bp) return ap - bp;
        // Fallback alphabetical by name
        return a.name.localeCompare(b.name);
    });
    
    return (
        <>
            <nav id="main-menu" className={`main-menu ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
                <ul>
                    {/* B. About Section - MAIN MENU with Dropdown */}
                    <li>
                        <Link to="/about">{t('navigation.about')}</Link>
                        <ul>
                            <li><Link to="/about">{t('navigation.submenu.aboutMMO')}</Link><span className="menu-desc">Learn about MMO</span></li>
                            <li><Link to="/about/mission-vision">{t('navigation.submenu.missionVisionStory')}</Link><span className="menu-desc">Our mission & vision</span></li>
                            <li><Link to="/about/organization-profile">{t('navigation.submenu.organizationProfile')}</Link><span className="menu-desc">Organization info</span></li>
                            <li><Link to="/about/strategic-units">{t('navigation.submenu.strategicUnits')}</Link><span className="menu-desc">Strategic units</span></li>
                            <li><Link to="/about/board-directors">{t('navigation.submenu.boardDirectorsExecutiveTeam')}</Link><span className="menu-desc">Leadership team</span></li>
                            <li><Link to="/about/organizational-structure">{t('navigation.submenu.organizationalStructure')}</Link><span className="menu-desc">Our structure</span></li>
                        </ul>
                    </li>
                    
                    {/* C. What We Do - MAIN MENU with Dropdown */}
                    <li>
                        <Link to="/what-we-do">{t('navigation.whatWeDo')}</Link>
                        <ul>
                            {/* What We Do Header */}
                            <li className="menu-header">What We Do</li>
                            {/* Individual Focus Areas */}
                            {sortedVisibleLinks && sortedVisibleLinks.length > 0 && sortedVisibleLinks.map(({ name, slug }) => (
                                <li key={slug}><Link to={`/what-we-do/focus-areas/${slug}`}>{name}</Link><span className="menu-desc">Focus area</span></li>
                            ))}
                            {/* Static What We Do Items */}
                            <li><Link to="/what-we-do/food-security">Food Security</Link><span className="menu-desc">Food programs</span></li>
                            <li><Link to="/what-we-do/livelihood-support">Livelihood Support</Link><span className="menu-desc">Livelihood programs</span></li>
                            
                            {/* Monitoring and Evaluation Header */}
                            <li className="menu-header">Monitoring and Evaluation</li>
                            <li><Link to="/what-we-do/monitoring-evaluation">Monitoring and Evaluation</Link><span className="menu-desc">M&E systems</span></li>
                        </ul>
                    </li>
                    
                    {/* D. Programs - MAIN MENU with Dropdown */}
                    <li>
                        <Link to="/programs/sitc">{t('navigation.programs')}</Link>
                        <ul>
                            {/* Main Programs Header */}
                            <li className="menu-header">Main Programs</li>
                            <li><Link to="/programs/sitc">{t('navigation.submenu.sitc')}</Link><span className="menu-desc">SITC program</span></li>
                            <li><Link to="/programs/taaban">{t('navigation.submenu.taaban')}</Link><span className="menu-desc">Taaban initiative</span></li>
                            
                            {/* Other Programs Header */}
                            <li className="menu-header">Other Programs</li>
                            <li><Link to="/programs/stay-in-afghanistan">{t('navigation.submenu.stayInAfghanistan')}</Link><span className="menu-desc">Stay in Afghanistan</span></li>
                        </ul>
                    </li>
                    
                    {/* E. Resources - MAIN MENU with Dropdown */}
                    <li>
                        <Link to="/resources">{t('navigation.resources')}</Link>
                        <ul>
                            <li><Link to="/resources/news-events">{t('navigation.submenu.newsEvents')}</Link><span className="menu-desc">Latest news</span></li>
                            <li><Link to="/resources/reports">{t('navigation.submenu.reportsPublications')}</Link><span className="menu-desc">Reports & docs</span></li>
                            <li><Link to="/resources/policies">{t('navigation.submenu.policies')}</Link><span className="menu-desc">Our policies</span></li>
                            <li><Link to="/resources/rfq-rfp">{t('navigation.submenu.rfqRfp')}</Link><span className="menu-desc">Opportunities</span></li>
                            <li><Link to="/resources/jobs">{t('navigation.submenu.jobs', 'Jobs')}</Link><span className="menu-desc">Join us</span></li>
                            <li><Link to="/gallery-full">{t('navigation.submenu.gallery')}</Link><span className="menu-desc">Photo gallery</span></li>
                            <li><Link to="/resources/annual-reports">{t('navigation.submenu.annualReports')}</Link><span className="menu-desc">Annual reports</span></li>
                            <li><Link to="/resources/success-stories">{t('navigation.submenu.successStories')}</Link><span className="menu-desc">Success stories</span></li>
                            <li><Link to="/resources/certificates">{t('navigation.submenu.certificates')}</Link><span className="menu-desc">Graduate certificates</span></li>
                            <li><Link to="/resources/case-studies">{t('navigation.submenu.caseStudies')}</Link><span className="menu-desc">Case studies</span></li>
                            <li><Link to="/volunteer">{t('navigation.submenu.volunteerSection')}</Link><span className="menu-desc">Volunteer</span></li>
                            <li><Link to="/resources/trainings/programs">SITC Training Programs</Link><span className="menu-desc">SITC training programs</span></li>
                        </ul>
                    </li>
                    
                    {/* F. Additional Required Sections - MAIN MENU with Dropdown */}
                    <li>
                        <Link to="/complaints-feedback">{t('navigation.additionalSections')}</Link>
                        <ul>
                            <li><Link to="/complaints-feedback">{t('navigation.submenu.complaintsFeedback')}</Link><span className="menu-desc">Feedback</span></li>
                            <li><Link to="/ethics-compliance">{t('navigation.submenu.ethicsCompliance')}</Link><span className="menu-desc">Ethics</span></li>
                            <li><Link to="/terms-of-use">{t('navigation.submenu.termsOfUse')}</Link><span className="menu-desc">Terms</span></li>
                            <li><Link to="/privacy-policy">{t('navigation.submenu.privacyPolicy')}</Link><span className="menu-desc">Privacy</span></li>
                            <li><Link to="/cookies-settings">{t('navigation.submenu.cookiesSettings')}</Link><span className="menu-desc">Cookies</span></li>
                        </ul>
                    </li>
                    
                    {/* Contact */}
                    
                    <li><Link to="/contact">{t('navigation.contact')}</Link></li>
                </ul>
            </nav>
        </>
    );
};

export default MainMenu;
