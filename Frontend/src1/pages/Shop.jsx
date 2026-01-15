import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import ShopPageContent from '../components/shop/ShopPageContent';
import Footer from '../components/footer/Footer';

const Shop = () => {
    return (
        <>
            <HeaderV1 />
            <Breadcrumb pageTitle="shop page" breadcrumb="shop" />
            <ShopPageContent />
            <Footer />
        </>
    );
};

export default Shop;