import React from 'react';
import { useTranslation } from 'react-i18next';

const WhatWeDoContent = () => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';

    const focusAreas = [
        { key: 'education' },
        { key: 'wash' },
        { key: 'nutrition' },
        { key: 'livelihood' },
        { key: 'gbvProtection' },
        { key: 'foodSecurity' },
        { key: 'agriculture' },
        { key: 'emergencyShelter' }
    ];

    const provinceKeys = [
        'kabul', 'herat', 'nangarhar', 'balkh', 'kandahar', 'kunduz',
        'jalalabad', 'mazarESharif', 'baghlan', 'badakhshan', 'khost',
        'parwan', 'kapisa', 'logar', 'wardak'
    ];

    return (
        <div className={`what-we-do-page-sec pt-120 pb-100 ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
            <div className="container">
                <div className="row">
                    <div className="col-lg-12">
                        <div className={`page-header mb-5 ${isRTL ? 'rtl-direction' : ''}`}>
                            <h1>{t('whatWeDo.pageTitle')}</h1>
                            <p className="lead">
                                {t('whatWeDo.intro')}
                            </p>
                        </div>
                    </div>
                </div>

                <div id="focus-areas" className="row mb-5">
                    <div className="col-lg-12">
                        <h2 className={isRTL ? 'rtl-direction' : ''}>{t('whatWeDo.focusAreas.title')}</h2>
                        <div className="row mt-4">
                            {focusAreas.map((area, index) => (
                                <div key={index} className="col-lg-6 col-md-6 mb-4">
                                    <div className={`focus-area-card ${isRTL ? 'rtl-direction' : ''}`}>
                                        <h3>{t(`whatWeDo.focusAreas.${area.key}.title`)}</h3>
                                        <p>{t(`whatWeDo.focusAreas.${area.key}.description`)}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div id="geographic-coverage" className="row">
                    <div className="col-lg-12">
                        <h2 className={isRTL ? 'rtl-direction' : ''}>{t('whatWeDo.geographicCoverage.title')}</h2>
                        <p className={isRTL ? 'rtl-direction' : ''}>
                            {t('whatWeDo.geographicCoverage.description')}
                        </p>
                        <div className="provinces-list">
                            <div className="row">
                                {provinceKeys.map((provinceKey, index) => (
                                    <div key={index} className="col-lg-3 col-md-4 col-sm-6 mb-2">
                                        <div className={`province-item ${isRTL ? 'rtl-direction' : ''}`}>
                                            <i className={`fa fa-map-marker-alt ${isRTL ? 'me-0 ms-2' : 'me-2'}`}></i>
                                            {t(`whatWeDo.geographicCoverage.provinces.${provinceKey}`)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WhatWeDoContent;

