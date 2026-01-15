import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import ProgramListing from '../components/programs/ProgramListing';
import { useTranslation } from 'react-i18next';

const ProgramStayInAfghanistan = () => {
    const { t } = useTranslation();
    
    return (
        <>
            <SEOHead page="programs" customMeta={{
                title: t('programStay.metaTitle'),
                description: t('programStay.metaDescription'),
                keywords: t('programStay.metaKeywords')
            }} />
            <HeaderV1 />
            <Breadcrumb pageTitle={t('programs.stayInAfghanistan.pageTitle')} breadcrumb={t('programs.breadcrumb')} backgroundImage="/img/background/acdo-what-we-do-hero-bg.jpg" pageName="/programs/stay-in-afghanistan" />
            <ProgramListing programType="stay-in-afghanistan" showHeader={false} />
            <Footer />
        </>
    );
};

export default ProgramStayInAfghanistan;