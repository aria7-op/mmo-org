import React from 'react';
import { useTranslation } from 'react-i18next';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';

const PrivacyPolicy = () => {
    const { t } = useTranslation();

    return (
        <>
            <SEOHead page="homepage" customMeta={{
                title: t('privacyPolicyPage.metaTitle'),
                description: t('privacyPolicyPage.metaDescription')
            }} />
            <HeaderV1 />
            <Breadcrumb pageTitle={t('privacyPolicyPage.pageTitle')} breadcrumb={t('breadcrumb.privacyPolicy', 'privacy-policy')} />
            <div className="legal-page-sec pt-120 pb-100">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-10 mx-auto">
                            <div className="legal-content">
                                <h1>{t('privacyPolicyPage.title')}</h1>
                                <p><strong>{t('privacyPolicyPage.lastUpdated')}</strong></p>
                                
                                <h2>{t('privacyPolicyPage.sections.introduction.title')}</h2>
                                <p>{t('privacyPolicyPage.sections.introduction.content')}</p>

                                <h2>{t('privacyPolicyPage.sections.informationCollect.title')}</h2>
                                <p>{t('privacyPolicyPage.sections.informationCollect.intro')}</p>
                                <ul>
                                    {t('privacyPolicyPage.sections.informationCollect.items', { returnObjects: true }).map((item, index) => (
                                        <li key={index}>{item}</li>
                                    ))}
                                </ul>

                                <h2>{t('privacyPolicyPage.sections.informationUse.title')}</h2>
                                <p>{t('privacyPolicyPage.sections.informationUse.intro')}</p>
                                <ul>
                                    {t('privacyPolicyPage.sections.informationUse.items', { returnObjects: true }).map((item, index) => (
                                        <li key={index}>{item}</li>
                                    ))}
                                </ul>

                                <h2>{t('privacyPolicyPage.sections.dataSecurity.title')}</h2>
                                <p>{t('privacyPolicyPage.sections.dataSecurity.content')}</p>

                                <h2>{t('privacyPolicyPage.sections.dataRetention.title')}</h2>
                                <p>{t('privacyPolicyPage.sections.dataRetention.content')}</p>

                                <h2>{t('privacyPolicyPage.sections.yourRights.title')}</h2>
                                <p>{t('privacyPolicyPage.sections.yourRights.intro')}</p>
                                <ul>
                                    {t('privacyPolicyPage.sections.yourRights.items', { returnObjects: true }).map((item, index) => (
                                        <li key={index}>{item}</li>
                                    ))}
                                </ul>

                                <h2>{t('privacyPolicyPage.sections.cookies.title')}</h2>
                                <p>{t('privacyPolicyPage.sections.cookies.content')}</p>

                                <h2>{t('privacyPolicyPage.sections.thirdPartyLinks.title')}</h2>
                                <p>{t('privacyPolicyPage.sections.thirdPartyLinks.content')}</p>

                                <h2>{t('privacyPolicyPage.sections.changes.title')}</h2>
                                <p>{t('privacyPolicyPage.sections.changes.content')}</p>

                                <h2>{t('privacyPolicyPage.sections.contactUs.title')}</h2>
                                <p>{t('privacyPolicyPage.sections.contactUs.intro')}</p>
                                <p>
                                    {t('privacyPolicyPage.sections.contactUs.email')}: info.missionmind@gmail.com<br />
                                    {t('privacyPolicyPage.sections.contactUs.phone')}: +93 77 975 2121<br />
                                    {t('privacyPolicyPage.sections.contactUs.address')}: 15th House, 4th St, Qalai Fatullah, Kabul, Afghanistan
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </>
    );
};

export default PrivacyPolicy;




