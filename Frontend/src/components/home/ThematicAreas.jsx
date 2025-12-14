import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const ThematicAreas = () => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';

    const thematicAreas = [
        {
            id: 1,
            title: t('homepage.thematicAreas.education.title', { defaultValue: 'Education' }),
            description: t('homepage.thematicAreas.education.description', { defaultValue: 'Community-based education and literacy programs' }),
            icon: 'fa-graduation-cap',
            color: '#0f68bb'
        },
        {
            id: 2,
            title: t('homepage.thematicAreas.wash.title', { defaultValue: 'WASH' }),
            description: t('homepage.thematicAreas.wash.description', { defaultValue: 'Water, Sanitation, and Hygiene infrastructure' }),
            icon: 'fa-tint',
            color: '#0f68bb'
        },
        {
            id: 3,
            title: t('homepage.thematicAreas.nutrition.title', { defaultValue: 'Nutrition' }),
            description: t('homepage.thematicAreas.nutrition.description', { defaultValue: 'Nutrition programs for vulnerable populations' }),
            icon: 'fa-apple-alt',
            color: '#0f68bb'
        },
        {
            id: 4,
            title: t('homepage.thematicAreas.livelihood.title', { defaultValue: 'Livelihood' }),
            description: t('homepage.thematicAreas.livelihood.description', { defaultValue: 'Sustainable livelihood and income generation' }),
            icon: 'fa-briefcase',
            color: '#0f68bb'
        },
        {
            id: 5,
            title: t('homepage.thematicAreas.gbvProtection.title', { defaultValue: 'GBV Protection' }),
            description: t('homepage.thematicAreas.gbvProtection.description', { defaultValue: 'Gender-based violence protection services' }),
            icon: 'fa-shield-alt',
            color: '#0f68bb'
        },
        {
            id: 6,
            title: t('homepage.thematicAreas.foodSecurity.title', { defaultValue: 'Food Security' }),
            description: t('homepage.thematicAreas.foodSecurity.description', { defaultValue: 'Food security and emergency food assistance' }),
            icon: 'fa-seedling',
            color: '#0f68bb'
        },
        {
            id: 7,
            title: t('homepage.thematicAreas.agriculture.title', { defaultValue: 'Agriculture' }),
            description: t('homepage.thematicAreas.agriculture.description', { defaultValue: 'Agricultural development and support' }),
            icon: 'fa-tractor',
            color: '#0f68bb'
        },
        {
            id: 8,
            title: t('homepage.thematicAreas.emergencyShelter.title', { defaultValue: 'Emergency Shelter' }),
            description: t('homepage.thematicAreas.emergencyShelter.description', { defaultValue: 'Emergency shelter and NFI distribution' }),
            icon: 'fa-home',
            color: '#0f68bb'
        },
        {
            id: 9,
            title: t('homepage.thematicAreas.health.title', { defaultValue: 'Health' }),
            description: t('homepage.thematicAreas.health.description', { defaultValue: 'Health services and medical support' }),
            icon: 'fa-heartbeat',
            color: '#0f68bb'
        },
        {
            id: 10,
            title: t('homepage.thematicAreas.childProtection.title', { defaultValue: 'Child Protection' }),
            description: t('homepage.thematicAreas.childProtection.description', { defaultValue: 'Child protection and welfare services' }),
            icon: 'fa-child',
            color: '#0f68bb'
        },
        {
            id: 11,
            title: t('homepage.thematicAreas.communityDevelopment.title', { defaultValue: 'Community Development' }),
            description: t('homepage.thematicAreas.communityDevelopment.description', { defaultValue: 'Community capacity building and development' }),
            icon: 'fa-users',
            color: '#0f68bb'
        },
        {
            id: 12,
            title: t('homepage.thematicAreas.disasterRelief.title', { defaultValue: 'Disaster Relief' }),
            description: t('homepage.thematicAreas.disasterRelief.description', { defaultValue: 'Emergency response and disaster relief' }),
            icon: 'fa-hands-helping',
            color: '#0f68bb'
        }
    ];

    return (
        <div className={`thematic-areas-sec pt-120 pb-90 ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
            <div className="container">
                <div className="row">
                    <div className="col-lg-12">
                        <div className={`sec-title text-center mb-5 ${isRTL ? 'rtl-direction' : ''}`}>
                            <h1>{t('homepage.thematicAreas.title', { defaultValue: 'Thematic Areas of Focus' })}</h1>
                            <div className="border-shape mx-auto"></div>
                            <p className="mt-3">{t('homepage.thematicAreas.description', { 
                                defaultValue: 'At MMO, our commitment to sustainable development and livelihood improvement is reflected in our multifaceted approach, encompassing a wide range of thematic areas. Our dedication goes beyond these domains, allowing us to empower Afghan communities comprehensively.' 
                            })}</p>
                        </div>
                    </div>
                </div>
                <div className="row">
                    {thematicAreas.map(area => (
                        <div className="col-lg-3 col-md-4 col-sm-6 mb-4" key={area.id}>
                            <div className="thematic-area-card h-100 text-center" style={{
                                background: '#fff',
                                borderRadius: '10px',
                                padding: '30px 20px',
                                boxShadow: '0 5px 15px rgba(0,0,0,0.08)',
                                transition: 'all 0.3s ease',
                                height: '100%',
                                border: '2px solid transparent'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-5px)';
                                e.currentTarget.style.boxShadow = '0 10px 25px rgba(15, 104, 187, 0.15)';
                                e.currentTarget.style.borderColor = '#0f68bb';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = '0 5px 15px rgba(0,0,0,0.08)';
                                e.currentTarget.style.borderColor = 'transparent';
                            }}>
                                <div className="area-icon mb-3" style={{ fontSize: '48px', color: area.color }}>
                                    <i className={`fa ${area.icon}`}></i>
                                </div>
                                <h4 className="mb-3" style={{ color: '#292929', fontSize: '18px' }}>{area.title}</h4>
                                <p className="mb-0" style={{ color: '#666', fontSize: '14px' }}>{area.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="row mt-5">
                    <div className="col-lg-12 text-center">
                        <Link to="/what-we-do" className="btn btn-primary" style={{ backgroundColor: '#0f68bb', padding: '12px 40px' }}>
                            {t('homepage.thematicAreas.learnMore', { defaultValue: 'Learn More About Our Work' })} <i className="fa fa-arrow-right ms-2"></i>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ThematicAreas;


