import React from 'react';
import { useTranslation } from 'react-i18next';

const ProgramTAABANContent = () => {
    const { t } = useTranslation();

    return (
        <div className="program-page-sec pt-120 pb-100">
            <div className="container">
                <div className="row">
                    <div className="col-lg-12">
                        <div className="program-content">
                            <h1>{t('programs.taaban.pageTitle')}</h1>
                            <h2>{t('programs.taaban.subtitle')}</h2>
                            <p>{t('programs.taaban.description')}</p>
                            
                            <h3>{t('programs.taaban.objectives.title')}</h3>
                            <ul>
                                <li>{t('programs.taaban.objectives.items.1')}</li>
                                <li>{t('programs.taaban.objectives.items.2')}</li>
                                <li>{t('programs.taaban.objectives.items.3')}</li>
                                <li>{t('programs.taaban.objectives.items.4')}</li>
                                <li>{t('programs.taaban.objectives.items.5')}</li>
                            </ul>

                            <h3>{t('programs.taaban.components.title')}</h3>
                            <ul>
                                <li>{t('programs.taaban.components.items.1')}</li>
                                <li>{t('programs.taaban.components.items.2')}</li>
                                <li>{t('programs.taaban.components.items.3')}</li>
                                <li>{t('programs.taaban.components.items.4')}</li>
                                <li>{t('programs.taaban.components.items.5')}</li>
                            </ul>

                            <h3>{t('programs.taaban.impact.title')}</h3>
                            <p>{t('programs.taaban.impact.description')}</p>

                            <h3>{t('programs.taaban.targetGroups.title')}</h3>
                            <p>{t('programs.taaban.targetGroups.description')}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProgramTAABANContent;




