import React from 'react';
import EventV1Data from '../../jsonData/EventV1Data.json'
import SingleEvent from './SingleEvent';
import { useTranslation } from 'react-i18next';

const SingleEventWrapper = ({ partial = false }) => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';

    return (
        <>
            <div className={`event-title ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
                <h1>{t('homepage.event.projectsStats')} <span>46</span> {t('homepage.event.projectsStatsSuffix')} <span>15</span> {t('homepage.event.provinces')}</h1>
            </div>
            {partial &&
                <>
                    {EventV1Data.slice(0, 2).map(event =>
                        <SingleEvent event={event} key={event.id} />
                    )}
                </> ||
                <>
                    {EventV1Data.map(event =>
                        <SingleEvent event={event} key={event.id} />
                    )}
                </>
            }
        </>
    );
};

export default SingleEventWrapper;