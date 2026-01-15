import React from 'react';
import SocialShare from '../others/SocialShare';
import { useTranslation } from 'react-i18next';

const HeaderTopV1 = () => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    
    return (
        <>
            <div className={`hd-top-sec ${isRTL ? 'rtl-direction' : ''}`} style={{ 
                width: '100%', 
                maxWidth: '100%', 
                margin: 0, 
                padding: '4px 0', 
                minHeight: '10px', 
                direction: isRTL ? 'rtl' : 'ltr',
                background: 'linear-gradient(135deg, #f8fbfc 0%, #e9ecef 100%)',
                borderBottom: '1px solid #dee2e6'
            }}>
                <div className="container position-relative" style={{ maxWidth: '1170px', margin: '0 auto', zIndex: 1 }}>
                    <div className="row align-items-center" style={{ minHeight: '10px' }}>
                        <div className={`col-md-6 ${isRTL ? 'text-end' : 'text-start'}`}>
                            <div className="contact-info" style={{ display: 'inline-flex', alignItems: 'center', gap: '15px', fontSize: '13px' }}>
                                <div className="info-box" style={{ padding: 0 }}>
                                    <span className="info-title" style={{ color: '#5a6c7d', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{t('header.phone')}</span>
                                    <span><a href="tel:+93779752121" style={{ color: '#2c3e50', fontSize: '13px', fontWeight: '500' }}>+93 77 975 2121</a></span>
                                </div>
                                <div className="info-box" style={{ padding: 0 }}>
                                    <span className="info-title" style={{ color: '#5a6c7d', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{t('header.email')}</span>
                                    <span><a href="mailto:info.missionmind@gmail.com" style={{ color: '#2c3e50', fontSize: '13px', fontWeight: '500' }}>info.missionmind@gmail.com</a></span>
                                </div>
                            </div>
                        </div>
                        <div className={`col-md-6 ${isRTL ? 'text-start' : 'text-end'}`}>
                            <div className="social-profile" style={{ display: 'inline-flex', justifyContent: 'flex-end', alignItems: 'center', height: '100%' }}>
                                <SocialShare />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default HeaderTopV1;