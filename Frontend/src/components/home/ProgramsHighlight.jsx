import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const ProgramsHighlight = () => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';

    const programs = [
        {
            id: 1,
            title: 'SITC',
            description: t('homepage.programs.sitc.description', { defaultValue: 'Supporting Individual Training and Capacity building program focused on empowering individuals through skills development.' }),
            link: '/programs/sitc',
            icon: 'fa-graduation-cap'
        },
        {
            id: 2,
            title: 'TAABAN',
            description: t('homepage.programs.taaban.description', { defaultValue: 'Community resilience and livelihood support program building sustainable communities across Afghanistan.' }),
            link: '/programs/taaban',
            icon: 'fa-hands-helping'
        },
        {
            id: 3,
            title: 'Stay in Afghanistan',
            description: t('homepage.programs.stayInAfghanistan.description', { defaultValue: 'Comprehensive program supporting communities to remain and thrive in Afghanistan through various interventions.' }),
            link: '/programs/stay-in-afghanistan',
            icon: 'fa-home'
        },
        {
            id: 4,
            title: t('homepage.programs.emergencyResponse.title', { defaultValue: 'Emergency Response' }),
            description: t('homepage.programs.emergencyResponse.description', { defaultValue: 'Rapid emergency response and disaster relief programs providing immediate assistance to affected communities.' }),
            link: '/what-we-do#focus-areas',
            icon: 'fa-hands-helping'
        }
    ];

    return (
        <div className={`programs-highlight-sec pt-120 pb-90 ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
            <div className="container">
                <div className="row">
                    <div className="col-lg-12">
                        <div className={`sec-title text-center mb-5 ${isRTL ? 'rtl-direction' : ''}`}>
                            <h1>{t('homepage.programs.title', { defaultValue: 'Our Programs' })}</h1>
                            <div className="border-shape mx-auto"></div>
                            <p className="mt-3">{t('homepage.programs.description', { 
                                defaultValue: 'Our flagship programs designed to create lasting impact in education, livelihoods, and community development.' 
                            })}</p>
                        </div>
                    </div>
                </div>
                <div className="row justify-content-center">
                    {programs.map(program => (
                        <div className="col-lg-3 col-md-6 mb-4" key={program.id} style={{ display: 'flex' }}>
                            <div className="program-card w-100" style={{
                                background: '#fff',
                                borderRadius: '10px',
                                padding: '15px',
                                boxShadow: '0 5px 20px rgba(0,0,0,0.1)',
                                transition: 'all 0.3s ease',
                                height: '100%',
                                display: 'flex',
                                flexDirection: 'column'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-5px)';
                                e.currentTarget.style.boxShadow = '0 10px 30px rgba(15, 104, 187, 0.2)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = '0 5px 20px rgba(0,0,0,0.1)';
                            }}>
                                <div className="program-icon mb-2" style={{ fontSize: '36px', color: '#0f68bb' }}>
                                    <i className={`fa ${program.icon}`}></i>
                                </div>
                                <h3 className="mb-2" style={{ color: '#292929', fontSize: '18px' }}>{program.title}</h3>
                                <p className="mb-3" style={{ color: '#666', flex: 1, fontSize: '12px', lineHeight: '1.3', maxHeight: '50px', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>{program.description}</p>
                                <Link to={program.link} className="btn btn-outline-primary" style={{ borderColor: '#0f68bb', color: '#0f68bb' }}>
                                    {t('common.learnMore', { defaultValue: 'Learn More' })} <i className="fa fa-arrow-right ms-2"></i>
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="row mt-4">
                    <div className="col-lg-12 text-center">
                        <Link to="/what-we-do" className="btn btn-primary" style={{ backgroundColor: '#0f68bb', padding: '12px 40px' }}>
                            {t('homepage.programs.viewAll', { defaultValue: 'View All Programs' })} <i className="fa fa-arrow-right ms-2"></i>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProgramsHighlight;

