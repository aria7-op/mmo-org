import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import ContactContent from '../components/contact/ContactContent';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import { useTranslation } from 'react-i18next';
import { usePageSettings } from '../context/PageSettingsContext';
import { getImageUrlFromObject } from '../utils/apiUtils';
import { LANGUAGE_MAPPING } from '../config/api.config';

const Contact = () => {
    const { t, i18n } = useTranslation();
    const { pageSettings } = usePageSettings();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';

    // Resolve dynamic title/description and hero image from page settings without changing the hero component
    const contactSettings = pageSettings?.contact;
    const langKey = LANGUAGE_MAPPING[i18n.language] || 'en';

    const dynamicTitle = contactSettings?.title?.[langKey] || t('contact.title', 'Contact Us');
    const dynamicDescription = contactSettings?.description?.[langKey] || '';

    // Resolve hero image URL
    let heroBg = undefined;
    if (contactSettings?.heroImages?.length) {
        const firstHero = contactSettings.heroImages[0];
        heroBg = getImageUrlFromObject(firstHero.url || firstHero);
    } else if (contactSettings?.bodyImage) {
        heroBg = getImageUrlFromObject(contactSettings.bodyImage.url || contactSettings.bodyImage);
    }

    return (
        <>
            <SEOHead page="contact" />
            <HeaderV1 />
            {/* Keep using Breadcrumb (current hero), but feed dynamic title and background from PageSettings */}
            <Breadcrumb 
                pageTitle={dynamicTitle}
                breadcrumb={t('contact.page.breadcrumb', 'contact')} 
                backgroundImage={heroBg}
                showHeading={true}
            />
            <div className="page-content" dir={isRTL ? 'rtl' : 'ltr'}>
                {/* Optionally render dynamicDescription somewhere if desired */}
                <ContactContent />
            </div>
            <Footer />
        </>
    );
};

export default Contact;