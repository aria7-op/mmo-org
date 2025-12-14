import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import CartContent from '../components/cart/CartContent';
import Footer from '../components/footer/Footer';

const Cart = () => {
    return (
        <>
            <HeaderV1 />
            <Breadcrumb pageTitle="cart page" breadcrumb="cart" />
            <CartContent />
            <Footer />
        </>
    );
};

export default Cart;