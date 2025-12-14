import React from 'react';
import { Link } from 'react-router-dom';
import SingleEventWrapper from './SingleEventWrapper';
import { useTranslation } from 'react-i18next';

const Event = () => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    
    return (
        <>
            <div className={`event-sec pt-120 pb-90 ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
                <div className="container">
                    <div className="row">
                        <div className="col-lg-7 col-12">
                            <div className={`sec-title ${isRTL ? 'rtl-direction' : ''}`}>
                                <h1>{t('homepage.event.title')}</h1>
                                <div className="border-shape"></div>
                            </div>
                            <div className="feature-event">
                                <div className="feature-thumb">
                                    <img src="/img/event/acdo-event-1.jpg" alt={t('homepage.event.featuredEvent.title')} />
                                </div>
                                <div className={`feature-event-text d-sm-flex align-items-center justify-content-between ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
                                    <div className="feature-event-left">
                                        <h2><Link to="/donation">{t('homepage.event.featuredEvent.title')}</Link></h2>
                                        <div className="col-sm-6 col-12">
                                            <div className="event-meta">
                                                <ul>
                                                    <li><i className="fa-solid fa-location-dot"></i>{t('homepage.event.featuredEvent.location')}</li>
                                                    <li><i className="fa-regular fa-calendar"></i>{t('homepage.event.featuredEvent.date')}</li>
                                                    <li><i className="fa-regular fa-clock"></i>{t('homepage.event.featuredEvent.time')}</li>
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="event-button-area">
                                        <div className="event-button">
                                            <Link to="/donation">{t('homepage.event.featuredEvent.learnMore')}</Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-5 col-12">
                            <SingleEventWrapper />
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Event;