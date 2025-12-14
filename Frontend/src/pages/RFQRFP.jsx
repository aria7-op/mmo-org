import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import ComingSoonSection from '../components/common/ComingSoonSection';

const RFQRFP = () => {
    return (
        <>
            <SEOHead page="resources" customMeta={{
                title: "RFQs / RFPs - Mission Mind Organization",
                description: "Access Mission Mind Organization RFQ and RFP opportunities. MMO RFQ RFP opportunities for vendors and partners in Afghanistan."
            }} />
            <HeaderV1 />
            <Breadcrumb pageTitle="RFQs / RFPs" breadcrumb="rfq-rfp" />
            <ComingSoonSection title="RFQs / RFPs" />
            <Footer />
        </>
    );
};

export default RFQRFP;



