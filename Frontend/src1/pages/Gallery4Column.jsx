import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Gallery4ColumnContent from '../components/gallery/Gallery4ColumnContent';
import Footer from '../components/footer/Footer';

const Gallery4Column = () => {
    return (
        <>
            <HeaderV1 />
            <Breadcrumb pageTitle="gallery 04 column" breadcrumb="gallery4-column" />
            <Gallery4ColumnContent />
            <Footer />
        </>
    );
};

export default Gallery4Column;