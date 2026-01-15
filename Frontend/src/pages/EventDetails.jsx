import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import EventDetailsContent from '../components/event/EventDetailsContent';
import Partner from '../components/partner/Partner';
import Footer from '../components/footer/Footer';

const EventDetails = () => {
    return (
        <>
            <HeaderV1 />
            <Breadcrumb pageTitle="event details" breadcrumb="event-details" pageName="/resources/news-events" />
            <EventDetailsContent />
            <Partner />
            <Footer />
        </>
    );
};

export default EventDetails;