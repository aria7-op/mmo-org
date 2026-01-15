import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import ProgramLandingPage from '../components/programs/ProgramLandingPage';
import { useTranslation } from 'react-i18next';

const ProgramSITC = () => {
    const { t } = useTranslation();
    
    const programData = {
        title: t('programs.sitc.pageTitle', 'SITC - Stay in International Training Center'),
        description: t('programs.sitc.subtitle', 'Empowering professionals through world-class training and education'),
        overview: t('programs.sitc.overview', 'SITC is a premier training center dedicated to building capacity and empowering professionals across Afghanistan. We offer comprehensive training programs that combine international standards with local relevance, ensuring our participants are equipped to meet the challenges of today\'s dynamic work environment.'),
        features: [
            {
                icon: 'fas fa-graduation-cap',
                title: t('programs.sitc.features.professionalTraining', 'Professional Training'),
                description: t('programs.sitc.features.professionalTrainingDesc', 'Industry-relevant courses designed by international experts')
            },
            {
                icon: 'fas fa-certificate',
                title: t('programs.sitc.features.certification', 'Certification Programs'),
                description: t('programs.sitc.features.certificationDesc', 'Internationally recognized certifications upon completion')
            },
            {
                icon: 'fas fa-users',
                title: t('programs.sitc.features.expertInstructors', 'Expert Instructors'),
                description: t('programs.sitc.features.expertInstructorsDesc', 'Learn from experienced professionals and industry leaders')
            },
            {
                icon: 'fas fa-globe',
                title: t('programs.sitc.features.globalStandards', 'Global Standards'),
                description: t('programs.sitc.features.globalStandardsDesc', 'Curriculum aligned with international best practices')
            }
        ],
        impacts: [
            { number: '5,000+', label: t('programs.sitc.impacts.trainees', 'Trainees') },
            { number: '150+', label: t('programs.sitc.impacts.courses', 'Courses') },
            { number: '95%', label: t('programs.sitc.impacts.satisfaction', 'Satisfaction Rate') },
            { number: '50+', label: t('programs.sitc.impacts.instructors', 'Expert Instructors') }
        ],
        readMoreLink: 'https://sitc.mmo.org.af',
        logoUrl: '/img/logos/sitc-logo.png',
        backgroundImage: '/img/background/sitc-bg.jpg'
    };
    
    return (
        <>
            <SEOHead page="programs" customMeta={{
                title: `${programData.title} - Mission Mind Organization`,
                description: programData.description,
                keywords: `SITC, education, Afghanistan, MMO, training, professional development`
            }} />
            <HeaderV1 />
            <Breadcrumb pageTitle={programData.title} breadcrumb={t('programs.breadcrumb', 'Programs')} backgroundImage="/img/background/acdo-what-we-do-hero-bg.jpg" pageName="/programs/sitc" />
            <ProgramLandingPage {...programData} />
            <Footer />
        </>
    );
};

export default ProgramSITC;