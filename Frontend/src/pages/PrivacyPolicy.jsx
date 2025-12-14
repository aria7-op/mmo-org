import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import ComingSoonSection from '../components/common/ComingSoonSection';

const PrivacyPolicy = () => {
    return (
        <>
            <SEOHead page="homepage" customMeta={{
                title: "Privacy Policy - Mission Mind Organization",
                description: "Privacy Policy for Mission Mind Organization. Learn how we collect, use, and protect your personal information."
            }} />
            <HeaderV1 />
            <Breadcrumb pageTitle="Privacy Policy" breadcrumb="privacy-policy" />
            <ComingSoonSection title="Privacy Policy" />
            <Footer />
        </>
    );
};

export default PrivacyPolicy;



