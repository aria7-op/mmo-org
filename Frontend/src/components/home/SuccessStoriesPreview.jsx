import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const SuccessStoriesPreview = () => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';

    const stories = [
        {
            id: 1,
            title: t('homepage.successStories.story1.title', { defaultValue: 'Education Transformation' }),
            description: t('homepage.successStories.story1.description', { defaultValue: 'How our education programs have transformed lives in rural communities.' }),
            image: '/img/causes/causes-1.jpg'
        },
        {
            id: 2,
            title: t('homepage.successStories.story2.title', { defaultValue: 'Clean Water Access' }),
            description: t('homepage.successStories.story2.description', { defaultValue: 'Bringing clean water and sanitation to thousands of families.' }),
            image: '/img/causes/causes-2.jpg'
        },
        {
            id: 3,
            title: t('homepage.successStories.story3.title', { defaultValue: 'Livelihood Support' }),
            description: t('homepage.successStories.story3.description', { defaultValue: 'Empowering communities through sustainable livelihood programs.' }),
            image: '/img/causes/causes-3.jpg'
        },
        {
            id: 4,
            title: t('homepage.successStories.story4.title', { defaultValue: 'Emergency Relief' }),
            description: t('homepage.successStories.story4.description', { defaultValue: 'Providing critical emergency assistance to disaster-affected communities.' }),
            image: '/img/causes/causes-4.jpg'
        }
    ];

    return (
        <div className={`success-stories-preview-sec pt-120 pb-90 ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr', background: '#f8f9fa' }}>
            <div className="container">
                <div className="row">
                    <div className="col-lg-12">
                        <div className={`sec-title text-center mb-5 ${isRTL ? 'rtl-direction' : ''}`}>
                            <h1>{t('homepage.successStories.title', { defaultValue: 'Success Stories' })}</h1>
                            <div className="border-shape mx-auto"></div>
                            <p className="mt-3">{t('homepage.successStories.description', { 
                                defaultValue: 'Read inspiring stories from our beneficiaries and communities we serve.' 
                            })}</p>
                        </div>
                    </div>
                </div>
                <div className="row justify-content-center">
                    {stories.map(story => (
                        <div className="col-lg-3 col-md-6 mb-4" key={story.id} style={{ display: 'flex' }}>
                            <div className="story-card w-100" style={{
                                background: '#fff',
                                borderRadius: '10px',
                                overflow: 'hidden',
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
                                <div className="story-image" style={{ height: '120px', overflow: 'hidden' }}>
                                    <img src={story.image} alt={story.title} className="img-fluid" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                </div>
                                <div className="story-content" style={{ display: 'flex', flexDirection: 'column', flex: 1, padding: '12px' }}>
                                    <h4 className="mb-2" style={{ color: '#292929', fontSize: '14px', lineHeight: '1.3' }}>{story.title}</h4>
                                    <p className="mb-2" style={{ color: '#666', flex: 1, fontSize: '12px', lineHeight: '1.3', maxHeight: '50px', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>{story.description}</p>
                                    <Link to="/resources/success-stories" className="text-primary" style={{ textDecoration: 'none', fontWeight: 'bold', marginTop: 'auto' }}>
                                        {t('common.readMore', { defaultValue: 'Read More' })} <i className="fa fa-arrow-right ms-2"></i>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="row mt-4">
                    <div className="col-lg-12 text-center">
                        <Link to="/resources/success-stories" className="btn btn-primary" style={{ backgroundColor: '#0f68bb', padding: '12px 40px' }}>
                            {t('homepage.successStories.viewAll', { defaultValue: 'View All Success Stories' })} <i className="fa fa-arrow-right ms-2"></i>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SuccessStoriesPreview;

