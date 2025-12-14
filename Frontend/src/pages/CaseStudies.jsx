import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import ComingSoonSection from '../components/common/ComingSoonSection';

const CaseStudies = () => {
    return (
        <>
            <SEOHead page="resources" customMeta={{
                title: "Case Studies - Mission Mind Organization",
                description: "Explore detailed case studies of Mission Mind Organization programs. WASH project case studies, education program case studies from Afghanistan."
            }} />
            <HeaderV1 />
            <Breadcrumb pageTitle="Case Studies" breadcrumb="case-studies" />
            <ComingSoonSection title="Case Studies" />
            <Footer />
        </>
    );
};

export default CaseStudies;



