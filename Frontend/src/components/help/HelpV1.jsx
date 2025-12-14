import React from 'react'
import HelpV1Data from '../../jsonData/HelpV1Data.json'
import SingleHelpV1 from './SingleHelpV1';
import DonationBox from './DonationBox';
import { useTranslation } from 'react-i18next';

const HelpV1 = () => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    
    return (
        <>
            <div className={`how-to-help-sec pt-120 pb-90 ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
                <div className="how-to-help-sec-overlay"></div>
                <div className="container position-relative">
                    <div className="row">
                        <div className="col-lg-6 col-12">
                            <DonationBox />
                        </div>
                        <div className="col-lg-6 col-12">
                            <div className="sec-title">
                                <h1>{t('homepage.howToHelp.title')}</h1>
                                <div className="border-shape"></div>
                            </div>
                            <div className={`how-to-help-box ${isRTL ? 'rtl-direction' : ''}`}>
                                {HelpV1Data.map(help =>
                                    <SingleHelpV1 help={help} key={help.id} />
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default HelpV1;