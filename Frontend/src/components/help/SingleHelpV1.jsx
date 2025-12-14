import React from 'react';
import { useTranslation } from 'react-i18next';

const SingleHelpV1 = ({ help }) => {
    const { t, i18n } = useTranslation();
    const { icon, id } = help;
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    
    // Map help item IDs to translation keys
    const translationMap = {
        1: 'sendDonation',
        2: 'becomeVolunteer',
        3: 'shareMedia'
    };
    
    const translationKey = translationMap[id] || 'sendDonation';
    const title = t(`homepage.howToHelp.${translationKey}.title`);
    const text = t(`homepage.howToHelp.${translationKey}.text`);

    return (
        <>
            <div className={`help-box-item ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
                <div className="help-box-icon">
                    <img src={`img/icon/${icon}`} alt={title} />
                </div>
                <div className="help-box-text">
                    <h2>{title}</h2>
                    <p>{text}</p>
                </div>
            </div>
        </>
    );
};

export default SingleHelpV1;