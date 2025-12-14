import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import ComingSoonSection from '../components/common/ComingSoonSection';

const Policies = () => {
    return (
        <>
            <SEOHead page="resources" customMeta={{
                title: "Policies - Mission Mind Organization",
                description: "Review Mission Mind Organization's policies and procedures. NGO policies and procedures Afghanistan."
            }} />
            <HeaderV1 />
            <Breadcrumb pageTitle="Policies" breadcrumb="policies" />
            <ComingSoonSection title="Policies" />
            <Footer />
        </>
    );
};

export default Policies;



