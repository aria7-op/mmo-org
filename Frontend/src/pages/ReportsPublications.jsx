import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import ComingSoonSection from '../components/common/ComingSoonSection';

const ReportsPublications = () => {
    return (
        <>
            <SEOHead page="resources" customMeta={{
                title: "Reports & Publications - Mission Mind Organization",
                description: "Access Mission Mind Organization's annual reports, project reports, and publications. Download MMO annual report PDF."
            }} />
            <HeaderV1 />
            <Breadcrumb pageTitle="Reports & Publications" breadcrumb="reports" />
            <ComingSoonSection title="Reports & Publications" />
            <Footer />
        </>
    );
};

export default ReportsPublications;



