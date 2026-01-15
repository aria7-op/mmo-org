import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import DonationContent from '../components/donation/DonationContent';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import PageHero from '../components/common/PageHero';

const Donation = () => {
    return (
        <>
            <SEOHead page="donation" />
            <HeaderV1 />
            <PageHero pageName="donate" />
            <DonationContent />
            <Footer />
        </>
    );
};

export default Donation;