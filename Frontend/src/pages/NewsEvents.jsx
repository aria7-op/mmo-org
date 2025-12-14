import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import ComingSoonSection from '../components/common/ComingSoonSection';

const NewsEvents = () => {
    return (
        <>
            <SEOHead page="resources" customMeta={{
                title: "News & Events - Mission Mind Organization",
                description: "Stay updated with Mission Mind Organization's latest news, events, and activities in Afghanistan."
            }} />
            <HeaderV1 />
            <Breadcrumb pageTitle="News & Events" breadcrumb="news-events" />
            <ComingSoonSection title="News & Events" />
            <Footer />
        </>
    );
};

export default NewsEvents;



