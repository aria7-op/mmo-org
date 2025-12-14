import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import SocialShare from '../others/SocialShare';
import { useTranslation } from 'react-i18next';
import { subscribeNewsletter } from '../../services/newsletter.service';

const Footer = () => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    const [submitting, setSubmitting] = useState(false);

    const handleNewsletterSubmit = async (event) => {
        event.preventDefault();
        
        const formData = new FormData(event.target);
        const email = formData.get('email');

        if (!email) {
            return;
        }

        setSubmitting(true);
        try {
            await subscribeNewsletter({
                email,
                preferences: {
                    events: true,
                    news: true,
                    programs: true,
                },
            });
            event.target.reset();
        } catch (error) {
            // Error is already handled in service with toast
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <>
            <footer className={isRTL ? 'rtl-direction' : ''} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
                <div className="footer-overlay"></div>
                <div className="footer-sec">
                    <div className="container position-relative">
                        <div className="row">
                            <div className="col-lg-4 col-sm-6">
                                <div className="footer-wedget-one">
                                    <Link to="/"><img src="/img/logo/footer_logo.png" alt={t('footer.logoAlt')} /></Link>
                                    <p>{t('footer.description')}</p>
                                    <div className="footer-social-profile">
                                        <SocialShare />
                                    </div>
                                </div>
                            </div>
                            <div className="col-lg-2 col-sm-6">
                                <div className="footer-widget-menu">
                                    <h2>{t('footer.quickLinks')}</h2>
                                    <ul>
                                        <li><Link to="#">{t('footer.supportForums')}</Link></li>
                                        <li><Link to="#">{t('footer.faqHelpCenter')}</Link></li>
                                        <li><Link to="/about">{t('footer.aboutUs')}</Link></li>
                                        <li><Link to="#">{t('footer.registerAccount')}</Link></li>
                                        <li><Link to="#">{t('footer.serviceHelp')}</Link></li>
                                    </ul>
                                </div>
                            </div>
                            <div className="col-lg-2 col-sm-6">
                                <div className="bussiness-time">
                                    <h2>{t('footer.contactInfo')}</h2>
                                    <span>{t('footer.needHelp')}</span>
                                    <ul>
                                        <li><a href="https://wa.me/93779752121" target="_blank" rel="noopener noreferrer">{t('footer.whatsAppBusiness')}</a></li>
                                        <li><a href="https://m.me/MissionMindOrg" target="_blank" rel="noopener noreferrer">{t('footer.facebookMessenger')}</a></li>
                                        <li>{t('footer.email')}: <a href="mailto:info.missionmind@gmail.com">info.missionmind@gmail.com</a></li>
                                    </ul>
                                </div>
                            </div>
                            <div className="col-lg-4 col-sm-6">
                                <div className="wedget-newsletter">
                                    <h2>{t('footer.newsletter')}</h2>
                                    <p>{t('footer.signUp')}</p>
                                    <form onSubmit={handleNewsletterSubmit}>
                                        <input placeholder={t('footer.emailPlaceholder')} type="email" name='email' autoComplete='off' required disabled={submitting} />
                                        <input type="submit" value={submitting ? '...' : t('footer.go')} disabled={submitting} />
                                    </form>
                                    <p>{t('footer.respectAdvice')}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="footer-bottom-sec">
                    <div className="container position-relative">
                        <div className="row">
                            <div className="col-md-12">
                                <div className="copy-right">
                                    <p>&copy; {(new Date().getFullYear())} <span><Link to="/">Mission Mind Organization (MMO),</Link></span> {t('footer.rightsReserved')} {t('footer.poweredBy')}: <Link to="https://ariadelta.com" target="_blank" rel="noopener noreferrer">Aria Delta Consulting Group</Link></p>
                                    <div className="footer-legal-links mt-2">
                                        <Link to="/terms-of-use">{t('footer.termsOfUse')}</Link> | 
                                        <Link to="/privacy-policy"> {t('footer.privacyPolicy')}</Link> | 
                                        <Link to="/cookies-settings"> {t('footer.cookiesSettings')}</Link> | 
                                        <Link to="/ethics-compliance"> {t('footer.ethicsCompliance')}</Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </footer>
        </>
    );
};

export default Footer;