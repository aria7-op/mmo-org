import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import ComingSoonSection from '../components/common/ComingSoonSection';

const Resources = () => {
    return (
        <>
            <SEOHead page="resources" />
            <HeaderV1 />
            <Breadcrumb pageTitle="Resources" breadcrumb="resources" />
            <ComingSoonSection title="Resources" />
            <Footer />
        </>
    );
};

export default Resources;



