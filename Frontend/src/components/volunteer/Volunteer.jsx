import React from 'react';
import VolunteerV1Data from '../../jsonData/VolunteerV1Data.json'
import SingleVolunteer from './SingleVolunteer';
import { useTranslation } from 'react-i18next';

const Volunteer = () => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    
    return (
        <>
            <div className={`team-sec pt-120 pb-50 ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
                <div className="container">
                    <div className="row">
                        <div className="col-md-12">
                            <div className={`sec-title ${isRTL ? 'rtl-direction' : ''}`}>
                                <h1>{t('homepage.volunteer.title')}</h1>
                                <div className="border-shape"></div>
                                <p>{t('homepage.volunteer.description')} <span>{t('homepage.volunteer.impact')}</span></p>
                            </div>
                        </div>
                    </div>
                    <div className="row">
                        {VolunteerV1Data.slice(0, 4).map(team =>
                            <div className="col-lg-3 col-md-6 col-12" key={team.id}>
                                <SingleVolunteer team={team} />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};

export default Volunteer;