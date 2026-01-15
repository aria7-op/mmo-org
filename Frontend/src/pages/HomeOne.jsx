import React, { useEffect, useMemo } from 'react';
import HeroSlider from '../components/Slider/HeroSlider';
import MainLayout from '../layouts/MainLayout';
import WelcomeSection from '../components/home/WelcomeSection';
import OurProjects from '../components/home/OurProjects';
import ProgramsHighlight from '../components/home/ProgramsHighlight';
import SuccessStoriesPreview from '../components/home/SuccessStoriesPreview';
import OurCompetencies from '../components/home/OurCompetencies';
import OurStakeholders from '../components/home/OurStakeholders';
import Partner from '../components/partner/Partner';
import SEOHead from '../components/seo/SEOHead';
import StructuredData from '../components/seo/StructuredData';
import { usePageSettings } from '../context/PageSettingsContext';
import { getImageUrlFromObject } from '../utils/apiUtils';

const HomeOne = () => {
    const { pageSettings, ensurePageSetting } = usePageSettings();

    // Always fetch from /bck/page-settings/home (API returns pageName:'/' for Home)
    useEffect(() => {
        ensurePageSetting?.('/');
    }, []);

    const homeSettings = pageSettings?.['/'] || pageSettings?.home;

    const bodyImageUrl = useMemo(() => {
        return homeSettings?.bodyImage ? getImageUrlFromObject(homeSettings.bodyImage) : null;
    }, [homeSettings]);

    return (
        <MainLayout>
            <div style={{
                position: 'relative',
                minHeight: '100vh',
                backgroundImage: bodyImageUrl ? `url(${bodyImageUrl})` : 'none',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                backgroundAttachment: 'fixed'
            }}>
                <HeroSlider />
                
                {/* Reduce vertical spacing between sections on the landing page */}
                <style>{`
                    .home-content-wrapper .section-padding { padding: 28px 0 !important; }
                    .home-content-wrapper .mb-80 { margin-bottom: 32px !important; }
                    .home-content-wrapper .sec-title { margin-bottom: 24px !important; }
                `}</style>
                <div className="home-content-wrapper" style={{ position: 'relative' }}>
                    <WelcomeSection />
                    <SuccessStoriesPreview />
                    <ProgramsHighlight />
                    <OurProjects />
                    <OurStakeholders />
                    <OurCompetencies />
                    {/* <TestimonialV1 /> */}
                    <Partner />
                </div>
            </div>
        </MainLayout>
    );
};

export default HomeOne;