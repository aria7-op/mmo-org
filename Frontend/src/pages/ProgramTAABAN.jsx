import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';

const ProgramTAABAN = () => {
    return (
        <>
            <SEOHead page="programs" customMeta={{
                title: "TAABAN Program - Mission Mind Organization | Livelihood & Community Resilience Afghanistan",
                description: "TAABAN program by Mission Mind Organization supports livelihoods and builds community resilience in Afghanistan. Learn about our TAABAN community resilience projects.",
                keywords: "TAABAN program livelihood Afghanistan, TAABAN community resilience project, TAABAN beneficiary story"
            }} />
            <HeaderV1 />
            <Breadcrumb pageTitle="TAABAN Program" breadcrumb="programs" />
            
            {/* Coming Soon Content */}
            <section className="pd-top-120 pd-bottom-120">
                <div className="container">
                    <div className="row align-items-center">
                        <div className="col-lg-12">
                            <div style={styles.comingSoonContainer}>
                                <h2 style={styles.comingSoonTitle}>Coming Soon</h2>
                                <p style={styles.comingSoonSubtitle}>
                                    We're preparing detailed information about the TAABAN Program. 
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

export default ProgramTAABAN;



