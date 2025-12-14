import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import NotFoundContent from '../components/notFound/NotFoundContent';
import Footer from '../components/footer/Footer';

const NotFound = () => {
    return (
        <>
            <HeaderV1 />
            <Breadcrumb pageTitle="Error Page" breadcrumb="404" />
            <NotFoundContent />
            <Footer />
        </>
    );
};

export default NotFound;