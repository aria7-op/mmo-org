import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import ProgramListing from '../components/programs/ProgramListing';
import { useTranslation } from 'react-i18next';

const ProgramTAABAN = () => {
    const { t } = useTranslation();
    
    return (
        <>
            <SEOHead page="programs" customMeta={{
                title: `${t('programs.taaban.pageTitle')} - Mission Mind Organization`,
                description: t('programs.taaban.description'),
                keywords: `TAABAN, livelihood, resilience, Afghanistan, MMO`
            }} />
            <HeaderV1 />
            <Breadcrumb pageTitle={t('programs.taaban.pageTitle')} breadcrumb={t('programs.breadcrumb')} backgroundImage="/img/background/acdo-what-we-do-hero-bg.jpg" pageName="/programs/taaban" />
            <ProgramListing programType="taaban" />
            <Footer />
        </>
    );
};

export default ProgramTAABAN;