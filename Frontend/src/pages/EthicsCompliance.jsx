import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import ComingSoonSection from '../components/common/ComingSoonSection';

const EthicsCompliance = () => {
    return (
        <>
            <SEOHead page="homepage" customMeta={{
                title: "Ethics & Compliance - Mission Mind Organization",
                description: "Mission Mind Organization's commitment to ethics, transparency, and compliance. Learn about our ethical standards and compliance policies."
            }} />
            <HeaderV1 />
            <Breadcrumb pageTitle="Ethics & Compliance" breadcrumb="ethics-compliance" />
            <ComingSoonSection title="Ethics & Compliance" />
            <Footer />
        </>
    );
};

export default EthicsCompliance;



