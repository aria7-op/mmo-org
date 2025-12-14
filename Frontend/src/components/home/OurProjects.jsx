import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import CausesV1Data from '../../jsonData/CausesV1Data.json';
import SingleCauses from '../causes/SingleCauses';

const OurProjects = () => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';

    return (
        <div className={`our-projects-sec pt-120 pb-90 ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr', background: '#f8f9fa' }}>
            <div className="container">
                <div className="row">
                    <div className="col-lg-12">
                        <div className={`sec-title text-center mb-5 ${isRTL ? 'rtl-direction' : ''}`}>
                            <h1>{t('homepage.ourProjects.title', { defaultValue: 'Our Projects' })}</h1>
                            <div className="border-shape mx-auto"></div>
                            <p className="mt-3">{t('homepage.ourProjects.description', { 
                                defaultValue: 'Explore our ongoing and completed projects that are making a real difference in communities across Afghanistan.' 
                            })}</p>
                        </div>
                    </div>
                </div>
                <div className="row justify-content-center">
                    {CausesV1Data.slice(0, 4).map(cause =>
                        <div className="col-lg-3 col-md-6 col-sm-12 mb-4" key={cause.id} style={{ display: 'flex' }}>
                            <div style={{ width: '100%' }}>
                                <SingleCauses cause={cause} />
                            </div>
                        </div>
                    )}
                </div>
                <div className="row mt-4">
                    <div className="col-lg-12 text-center">
                        <Link to="/cause-list" className="btn btn-outline-primary" style={{ borderColor: '#0f68bb', color: '#0f68bb', padding: '12px 40px' }}>
                            {t('homepage.ourProjects.viewAll', { defaultValue: 'View All Projects' })} <i className="fa fa-arrow-right ms-2"></i>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OurProjects;

