import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import CheckOutContent from '../components/checkOut/CheckOutContent';
import Footer from '../components/footer/Footer';

const CheckOut = () => {
    return (
        <>
            <HeaderV1 />
            <Breadcrumb pageTitle="checkout" breadcrumb="check-out" />
            <CheckOutContent />
            <Footer />
        </>
    );
};

export default CheckOut;