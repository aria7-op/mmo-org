import React from 'react';
import { Link } from 'react-router-dom';
import MenuSearch from './MenuSearch';
import LanguageSwitcher from '../common/LanguageSwitcher';
import { useTranslation } from 'react-i18next';

const HeaderMiddleV1 = () => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    
    return (
        <>
            <div className={`hd-middle-sec ${isRTL ? 'rtl-direction' : ''}`} style={{ width: '100%', maxWidth: '100%', margin: 0, padding: '15px 0', background: '#fff', direction: isRTL ? 'rtl' : 'ltr' }}>
                <div className="container" style={{ maxWidth: '1170px', margin: '0 auto' }}>
                    <div className="row align-items-center">
                        <div className={`col-md-6 ${isRTL ? 'text-end' : 'text-start'}`}>
                            <div className="logo">
                                <Link to="/"><img src="/img/logo/logo.png" alt={t('header.logoAlt')} /></Link>
                            </div>
                        </div>
                        <div className={`col-md-6 ${isRTL ? 'text-start' : 'text-end'}`}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '20px' }}>
                                <MenuSearch />
                                <div className="language-switcher-wrapper-middle">
                                    <LanguageSwitcher />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default HeaderMiddleV1;

