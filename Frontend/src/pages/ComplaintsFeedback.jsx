import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import ComingSoonSection from '../components/common/ComingSoonSection';

const ComplaintsFeedback = () => {
    return (
        <>
            <SEOHead page="homepage" customMeta={{
                title: "Complaints & Feedback - Mission Mind Organization",
                description: "Submit complaints or feedback to Mission Mind Organization. We value your input and are committed to addressing your concerns."
            }} />
            <HeaderV1 />
            <Breadcrumb pageTitle="Complaints & Feedback" breadcrumb="complaints-feedback" />
            <ComingSoonSection title="Complaints & Feedback" />
            <Footer />
        </>
    );
};

export default ComplaintsFeedback;



