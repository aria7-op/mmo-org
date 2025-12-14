import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const WelcomeSection = () => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';

    return (
        <div className={`welcome-section-sec pt-120 pb-90 ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
            <div className="container">
                <div className="row align-items-center">
                    <div className="col-lg-6 mb-4 mb-lg-0">
                        <div className={`welcome-content ${isRTL ? 'rtl-direction' : ''}`}>
                            <h2 className="mb-4">{t('homepage.welcome.title', { defaultValue: 'Welcome to Mission Mind Organization' })}</h2>
                            <p className="lead mb-4">
                                {t('homepage.welcome.description', { 
                                    defaultValue: 'Mission Mind Organization (MMO) is a registered non-governmental organization operating in Afghanistan since 2021. We are dedicated to empowering communities and building sustainable futures through comprehensive humanitarian programs focusing on education, WASH, food security, and emergency response.' 
                                })}
                            </p>
                            <div className="welcome-stats mb-4">
                                <div className="row">
                                    <div className="col-6 col-md-3 mb-3">
                                        <div className="stat-item text-center">
                                            <h3 className="mb-0" style={{ color: '#0f68bb', fontSize: '36px', fontWeight: 'bold' }}>14+</h3>
                                            <p className="mb-0" style={{ fontSize: '14px', color: '#666' }}>{t('homepage.welcome.yearsExperience', { defaultValue: 'Years of Experience' })}</p>
                                        </div>
                                    </div>
                                    <div className="col-6 col-md-3 mb-3">
                                        <div className="stat-item text-center">
                                            <h3 className="mb-0" style={{ color: '#0f68bb', fontSize: '36px', fontWeight: 'bold' }}>15</h3>
                                            <p className="mb-0" style={{ fontSize: '14px', color: '#666' }}>{t('homepage.welcome.provinces', { defaultValue: 'Provinces' })}</p>
                                        </div>
                                    </div>
                                    <div className="col-6 col-md-3 mb-3">
                                        <div className="stat-item text-center">
                                            <h3 className="mb-0" style={{ color: '#0f68bb', fontSize: '36px', fontWeight: 'bold' }}>46+</h3>
                                            <p className="mb-0" style={{ fontSize: '14px', color: '#666' }}>{t('homepage.welcome.projects', { defaultValue: 'Projects' })}</p>
                                        </div>
                                    </div>
                                    <div className="col-6 col-md-3 mb-3">
                                        <div className="stat-item text-center">
                                            <h3 className="mb-0" style={{ color: '#0f68bb', fontSize: '36px', fontWeight: 'bold' }}>1000+</h3>
                                            <p className="mb-0" style={{ fontSize: '14px', color: '#666' }}>{t('homepage.welcome.beneficiaries', { defaultValue: 'Beneficiaries' })}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <Link to="/about" className="btn btn-primary" style={{ backgroundColor: '#0f68bb', padding: '12px 30px' }}>
                                {t('homepage.welcome.learnMore', { defaultValue: 'Learn More About Us' })} <i className="fa fa-arrow-right ms-2"></i>
                            </Link>
                        </div>
                    </div>
                    <div className="col-lg-6">
                        <div className="welcome-image">
                            <img src="/img/background/acdo-what-we-do-hero-bg.jpg" alt="Mission Mind Organization" className="img-fluid rounded" style={{ boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WelcomeSection;


