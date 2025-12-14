import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const SingleEvent = ({ event }) => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    const { thumb, icon1, icon2, icon3, id } = event;
    
    // Get translations for this specific event
    const title = t(`homepage.event.events.${id}.title`);
    const location = t(`homepage.event.events.${id}.location`);
    const date = t(`homepage.event.events.${id}.date`);
    const time = t(`homepage.event.events.${id}.time`);

    return (
        <>
            <div className={`single-event ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
                <div className="event-thumb">
                    <img src={`img/event/${thumb}`} alt={`${title} event MMO Afghanistan`} />
                    <div className="event-overlay">
                        <h2><Link to="/event-sidebar">{title}</Link></h2>
                    </div>
                </div>
                <div className="event-desc">
                    <div className="event-meta">
                        <ul>
                            <li><i className={icon1}></i>{location}</li>
                            <li><i className={icon2}></i>{date}</li>
                            <li><i className={icon3}></i>{time}</li>
                        </ul>
                    </div>
                </div>
            </div>
        </>
    );
};

export default SingleEvent;