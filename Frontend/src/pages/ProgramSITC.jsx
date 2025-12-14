import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import { useTranslation } from 'react-i18next';

const ProgramSITC = () => {
    const { t } = useTranslation();
    
    return (
        <>
            <SEOHead page="programs" customMeta={{
                title: "SITC Program - Mission Mind Organization | Education Initiative Afghanistan",
                description: "SITC program by Mission Mind Organization provides community-based education initiatives in Afghanistan. Learn about our SITC education program impact and success stories.",
                keywords: "SITC program Afghanistan, SITC education initiative MMO, MMO SITC success story"
            }} />
            <HeaderV1 />
            <Breadcrumb pageTitle={t('programs.sitc.pageTitle')} breadcrumb={t('programs.breadcrumb')} backgroundImage="/img/background/acdo-what-we-do-hero-bg.jpg" />
            
            {/* Coming Soon Content */}
            <section className="pd-top-120 pd-bottom-120">
                <div className="container">
                    <div className="row align-items-center">
                        <div className="col-lg-12">
                            <div style={styles.comingSoonContainer}>
                                <h2 style={styles.comingSoonTitle}>Coming Soon</h2>
                                <p style={styles.comingSoonSubtitle}>
                                    We're preparing detailed information about the SITC Program. 
                                    <br />
                                    Please check back soon!
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            
            <Footer />
        </>
    );
};

const styles = {
    comingSoonContainer: {
        textAlign: 'center',
        padding: '60px 20px',
        minHeight: '400px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
    },
    comingSoonTitle: {
        fontSize: '3rem',
        fontWeight: 'bold',
        color: '#003d82',
        marginBottom: '20px',
    },
    comingSoonSubtitle: {
        fontSize: '1.2rem',
        color: '#666',
        lineHeight: '1.6',
    },
};

export default ProgramSITC;

