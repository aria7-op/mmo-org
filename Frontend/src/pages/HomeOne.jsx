import React from 'react';
import HeroSlider from '../components/Slider/HeroSlider';
import HeaderV1 from '../components/header/HeaderV1';
import WelcomeSection from '../components/home/WelcomeSection';
import OurProjects from '../components/home/OurProjects';
import ProgramsHighlight from '../components/home/ProgramsHighlight';
import SuccessStoriesPreview from '../components/home/SuccessStoriesPreview';
import ThematicAreas from '../components/home/ThematicAreas';
import HelpV1 from '../components/help/HelpV1';
import VolunteerForm from '../components/volunteer/VolunteerForm';
import Event from '../components/event/Event';
import Video from '../components/Video/Video';
import Volunteer from '../components/volunteer/Volunteer';
import TestimonialV1 from '../components/testimonial/TestimonialV1';
import BlogV1 from '../components/blog/BlogV1';
import Partner from '../components/partner/Partner';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import StructuredData from '../components/seo/StructuredData';
import NeedHelpWidget from '../components/home/NeedHelpWidget';

const HomeOne = () => {
    return (
        <>
            <SEOHead page="homepage" />
            <StructuredData 
                type="Organization"
                data={{
                    name: 'Mission Mind Organization',
                    url: 'https://mmo.arg.af',
                    phone: '+93-77-975-2121',
                    email: 'info.missionmind@gmail.com',
                    address: {
                        street: '15th House, 4th St, Qalai Fatullah'
                    },
                    socialMedia: [
                        'https://wa.me/93779752121',
                        'https://m.me/MissionMindOrg'
                    ]
                }}
            />
            <NeedHelpWidget />
            <HeaderV1 />
            <HeroSlider />
            <WelcomeSection />
            <OurProjects />
            <ProgramsHighlight />
            <SuccessStoriesPreview />
            <ThematicAreas />
            <HelpV1 />
            <VolunteerForm />
            <Event />
            <Video />
            <Volunteer />
            <TestimonialV1 />
            <BlogV1 />
            <Partner />
            <Footer />
        </>
    );
};

export default HomeOne;