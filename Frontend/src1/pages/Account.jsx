import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import AccountContent from '../components/account/AccountContent';
import Footer from '../components/footer/Footer';

const Account = () => {
    return (
        <>
            <HeaderV1 />
            <Breadcrumb pageTitle="my account" breadcrumb="account" />
            <AccountContent />
            <Footer />
        </>
    );
};

export default Account;