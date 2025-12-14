import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import ComingSoonSection from '../components/common/ComingSoonSection';

const SuccessStories = () => {
    return (
        <>
            <SEOHead page="resources" customMeta={{
                title: "Success Stories - Mission Mind Organization",
                description: "Read inspiring success stories from Mission Mind Organization beneficiaries. MMO success stories from education, WASH, and other programs."
            }} />
            <HeaderV1 />
            <Breadcrumb pageTitle="Success Stories" breadcrumb="success-stories" />
            <ComingSoonSection title="Success Stories" />
            <Footer />
        </>
    );
};

export default SuccessStories;



