import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import ComingSoonSection from '../components/common/ComingSoonSection';

const AnnualReports = () => {
    return (
        <>
            <SEOHead page="resources" customMeta={{
                title: "Annual Reports - Mission Mind Organization | Download MMO Annual Report PDF",
                description: "Download Mission Mind Organization's annual reports. Access MMO annual report PDF and learn about our impact in Afghanistan."
            }} />
            <HeaderV1 />
            <Breadcrumb pageTitle="Annual Reports" breadcrumb="annual-reports" />
            <ComingSoonSection title="Annual Reports" />
            <Footer />
        </>
    );
};

export default AnnualReports;



