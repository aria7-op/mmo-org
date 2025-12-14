import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const MainMenu = () => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    
    return (
        <>
            <nav id="main-menu" className={`main-menu ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
                <ul>
                    {/* B. About Section - MAIN MENU with Dropdown */}
                    <li>
                        <Link to="/about">{t('navigation.about')}</Link>
                        <ul>
                            <li><Link to="/about">{t('navigation.submenu.aboutMMO')}</Link></li>
                            <li><Link to="/about#mission-vision">{t('navigation.submenu.missionVisionStory')}</Link></li>
                            <li><Link to="/about#organization-profile">{t('navigation.submenu.organizationProfile')}</Link></li>
                            <li><Link to="/about#strategic-units">{t('navigation.submenu.strategicUnits')}</Link></li>
                            <li><Link to="/about#board-directors">{t('navigation.submenu.boardDirectorsExecutiveTeam')}</Link></li>
                            <li><Link to="/about#organizational-structure">{t('navigation.submenu.organizationalStructure')}</Link></li>
                        </ul>
                    </li>
                    
                    {/* C. What We Do - MAIN MENU with Dropdown */}
                    <li>
                        <Link to="/what-we-do">{t('navigation.whatWeDo')}</Link>
                        <ul>
                            <li><Link to="/what-we-do#focus-areas">{t('navigation.submenu.focusAreas')}</Link></li>
                            <li><Link to="/what-we-do#geographic-coverage">{t('navigation.submenu.workIn15Provinces')}</Link></li>
                        </ul>
                    </li>
                    
                    {/* D. Programs - MAIN MENU with Dropdown */}
                    <li>
                        <Link to="/programs/sitc">{t('navigation.programs')}</Link>
                        <ul>
                            <li><Link to="/programs/sitc">{t('navigation.submenu.sitc')}</Link></li>
                            <li><Link to="/programs/taaban">{t('navigation.submenu.taaban')}</Link></li>
                            <li><Link to="/programs/stay-in-afghanistan">{t('navigation.submenu.stayInAfghanistan')}</Link></li>
                        </ul>
                    </li>
                    
                    {/* E. Resources - MAIN MENU with Dropdown */}
                    <li>
                        <Link to="/resources">{t('navigation.resources')}</Link>
                        <ul>
                            <li><Link to="/resources/news-events">{t('navigation.submenu.newsEvents')}</Link></li>
                            <li><Link to="/resources/reports">{t('navigation.submenu.reportsPublications')}</Link></li>
                            <li><Link to="/resources/policies">{t('navigation.submenu.policies')}</Link></li>
                            <li><Link to="/resources/rfq-rfp">{t('navigation.submenu.rfqRfp')}</Link></li>
                            <li><Link to="/resources/jobs">{t('navigation.submenu.jobsFormAttachment')}</Link></li>
                            <li><Link to="/gallery-full">{t('navigation.submenu.gallery')}</Link></li>
                            <li><Link to="/resources/annual-reports">{t('navigation.submenu.annualReports')}</Link></li>
                            <li><Link to="/resources/success-stories">{t('navigation.submenu.successStories')}</Link></li>
                            <li><Link to="/resources/case-studies">{t('navigation.submenu.caseStudies')}</Link></li>
                            <li><Link to="/volunteer">{t('navigation.submenu.volunteerSection')}</Link></li>
                        </ul>
                    </li>
                    
                    {/* F. Additional Required Sections - MAIN MENU with Dropdown */}
                    <li>
                        <Link to="/complaints-feedback">{t('navigation.additionalSections')}</Link>
                        <ul>
                            <li><Link to="/complaints-feedback">{t('navigation.submenu.complaintsFeedback')}</Link></li>
                            <li><Link to="/ethics-compliance">{t('navigation.submenu.ethicsCompliance')}</Link></li>
                            <li><Link to="/terms-of-use">{t('navigation.submenu.termsOfUse')}</Link></li>
                            <li><Link to="/privacy-policy">{t('navigation.submenu.privacyPolicy')}</Link></li>
                            <li><Link to="/cookies-settings">{t('navigation.submenu.cookiesSettings')}</Link></li>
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