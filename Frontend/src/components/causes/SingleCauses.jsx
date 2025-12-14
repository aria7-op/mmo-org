import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const SingleCauses = ({ cause }) => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    const { thumb, currentValue, minimumValue, maximumValue, width, count, id, raised, goal, title: causeTitle, text: causeText } = cause;
    
    // Get translation for this specific cause, fallback to cause data if translation doesn't exist
    const translatedTitle = t(`homepage.recentCauses.causes.${id}.title`, { defaultValue: '' });
    const translatedText = t(`homepage.recentCauses.causes.${id}.text`, { defaultValue: '' });
    const title = translatedTitle || causeTitle || `Project ${id}`;
    const text = translatedText || causeText || 'Project description';

    return (
        <>
            <div className={`single-causes ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
                <div className="causes-thumb">
                    <img src={`img/causes/${thumb}`} alt={`${title} program MMO Afghanistan`} />
                    <div className="causes-thumb-overlay">
                        <div className="fund-progress-bar">
                            <div className="progress fund-progress">
                                <div className="progress-bar fund-bar" role="progressbar" aria-valuenow={currentValue} aria-valuemin={minimumValue} aria-valuemax={maximumValue} style={{ width: width }}>
                                </div>
                            </div>
                            <span className="progres_count">{count}%</span>
                        </div>
                    </div>
                </div>
                <div className="single-causes-text">
                    <h2><Link to="/cause-details">{title}</Link></h2>
                    <p>{text}</p>
                    <div className="causes-fund">
                        <span className="raised">{t('homepage.recentCauses.raised')} ${raised}</span>
                        <span className="goal">{t('homepage.recentCauses.goal')} ${goal}</span>
                    </div>
                    <div className="causes-button">
                        <span className="donate"><Link to="/donation">{t('homepage.recentCauses.donate')} </Link></span>
                        <span className="view_more"><Link to="/cause-details">{t('homepage.recentCauses.viewMore')} </Link></span>
                    </div>
                </div>
            </div>
        </>
    );
};

export default SingleCauses;