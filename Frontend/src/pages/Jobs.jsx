import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import ComingSoonSection from '../components/common/ComingSoonSection';

const Jobs = () => {
    return (
        <>
            <SEOHead page="jobs" />
            <HeaderV1 />
            <Breadcrumb pageTitle="Job Vacancies" breadcrumb="jobs" />
            <ComingSoonSection title="Job Vacancies" />
            <Footer />
        </>
    );
};

export default Jobs;



