import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import ComingSoonSection from '../components/common/ComingSoonSection';

const Donation = () => {
    return (
        <>
            <SEOHead page="donation" />
            <HeaderV1 />
            <Breadcrumb pageTitle="donation now" breadcrumb="donation" backgroundImage="/img/background/acdo-donation-hero-bg.jpg" />
            <ComingSoonSection title="Donations" />
            <Footer />
        </>
    );
};

export default Donation;