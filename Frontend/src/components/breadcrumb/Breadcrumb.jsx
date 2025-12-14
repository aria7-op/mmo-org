import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const Breadcrumb = ({ pageTitle, breadcrumb, backgroundImage }) => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    const backgroundStyle = backgroundImage ? {
        backgroundImage: `url(${backgroundImage})`
    } : {};

    return (
        <>
            <div className={`pagehding-sec ${isRTL ? 'rtl-direction' : ''}`} style={{ ...backgroundStyle, direction: isRTL ? 'rtl' : 'ltr' }}>
                <div className="images-overlay"></div>
                <div className="container position-relative">
                    <div className="row">
                        <div className="col-md-12">
                            <div className={`page-heading ${isRTL ? 'rtl-direction' : ''}`}>
                                <h1>{pageTitle ? pageTitle : "Not Found"}</h1>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className={`breadcrumb-sec ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
                <div className="container">
                    <div className="row">
                        <div className="col-md-12">
                            <div className={`breadcrumb-left ${isRTL ? 'rtl-direction' : ''}`}>
                                <ul>
                                    <li><Link to="/">{t('breadcrumb.home')}</Link></li>
                                    <li><Link to="#">{breadcrumb ? breadcrumb : "Not Found"}</Link></li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Breadcrumb;