import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import ComingSoonSection from '../components/common/ComingSoonSection';

const Contact = () => {
    return (
        <>
            <SEOHead page="contact" />
            <HeaderV1 />
            <Breadcrumb pageTitle="contact us" breadcrumb="contact" backgroundImage="/img/background/acdo-contact-hero-bg-best.jpg" />
            <ComingSoonSection title="Contact Us" />
            <Footer />
        </>
    );
};

export default Contact;