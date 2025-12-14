import React from 'react';
import SocialShare from '../others/SocialShare';
import { useTranslation } from 'react-i18next';

const SingleVolunteer = ({ team }) => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    const { thumb, id } = team;
    
    // Get translations for this specific volunteer
    const name = t(`homepage.volunteer.volunteers.${id}.name`);
    const designation = t(`homepage.volunteer.volunteers.${id}.designation`);

    return (
        <>
            <div className={`team-member ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
                <img src={`img/team/${thumb}`} alt={`${name} - ${designation} at Mission Mind Organization Afghanistan`} />
                <h2>{name}</h2>
                <p>{designation}</p>
                <SocialShare />
            </div>
        </>
    );
};

export default SingleVolunteer;