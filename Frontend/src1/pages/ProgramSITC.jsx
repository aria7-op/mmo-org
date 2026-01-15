import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import ProgramListing from '../components/programs/ProgramListing';
import { useTranslation } from 'react-i18next';

const ProgramSITC = () => {
    const { t } = useTranslation();
    
    return (
        <>
            <SEOHead page="programs" customMeta={{
                title: `${t('programs.sitc.pageTitle')} - Mission Mind Organization`,
                description: t('programs.sitc.description'),
                keywords: `SITC, education, Afghanistan, MMO`
            }} />
            <HeaderV1 />
            <Breadcrumb pageTitle={t('programs.sitc.pageTitle')} breadcrumb={t('programs.breadcrumb')} backgroundImage="/img/background/acdo-what-we-do-hero-bg.jpg" pageName="/programs/sitc" />
            <ProgramListing programType="sitc" />
            <Footer />
        </>
    );
};

export default ProgramSITC;