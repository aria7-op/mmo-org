import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import ProductDetailsContent from '../components/product/ProductDetailsContent';
import Footer from '../components/footer/Footer';

const ProductDetails = () => {
    return (
        <>
            <HeaderV1 />
            <Breadcrumb pageTitle="product details" breadcrumb="product-details" />
            <ProductDetailsContent />
            <Footer />
        </>
    );
};

export default ProductDetails;