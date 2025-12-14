import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import ComingSoonSection from '../components/common/ComingSoonSection';

const TermsOfUse = () => {
    return (
        <>
            <SEOHead page="homepage" customMeta={{
                title: "Terms of Use - Mission Mind Organization",
                description: "Terms of Use for Mission Mind Organization website. Please read these terms carefully before using our website."
            }} />
            <HeaderV1 />
            <Breadcrumb pageTitle="Terms of Use" breadcrumb="terms-of-use" />
            <ComingSoonSection title="Terms of Use" />
            <Footer />
        </>
    );
};

export default TermsOfUse;



