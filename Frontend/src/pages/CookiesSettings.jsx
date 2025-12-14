import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import ComingSoonSection from '../components/common/ComingSoonSection';

const CookiesSettingsPage = () => {
    return (
        <>
            <SEOHead page="homepage" customMeta={{
                title: "Cookies Settings - Mission Mind Organization",
                description: "Manage your cookie preferences for Mission Mind Organization website."
            }} />
            <HeaderV1 />
            <Breadcrumb pageTitle="Cookies Settings" breadcrumb="cookies-settings" />
            <ComingSoonSection title="Cookies Settings" />
            <Footer />
        </>
    );
};

export default CookiesSettingsPage;



