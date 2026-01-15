import React from 'react';
import { useTranslation } from 'react-i18next';

const ProgramStayInAfghanistanContent = () => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    const objectives = t('programStay.objectives', { returnObjects: true }) || [];
    const services = t('programStay.services', { returnObjects: true }) || [];

    return (
        <div className={`program-page-sec pt-120 pb-100 ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
            <div className="container">
                <div className="row">
                    <div className="col-lg-12">
                        <div className="program-content">
                            <h1>{t('programStay.title')}</h1>
                            <h2>{t('programStay.subtitle')}</h2>
                            <p>{t('programStay.intro')}</p>
                            
                            <h3>{t('programStay.objectivesTitle')}</h3>
                            <ul>
                                {Array.isArray(objectives) && objectives.map((item, idx) => (
                                    <li key={idx}>{item}</li>
                                ))}
                            </ul>

                            <h3>{t('programStay.servicesTitle')}</h3>
                            <ul>
                                {Array.isArray(services) && services.map((item, idx) => (
                                    <li key={idx}>{item}</li>
                                ))}
                            </ul>

                            <h3>{t('programStay.reachTitle')}</h3>
                            <p>{t('programStay.reachBody')}</p>

                            <h3>{t('programStay.partnershipsTitle')}</h3>
                            <p>{t('programStay.partnershipsBody')}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProgramStayInAfghanistanContent;




