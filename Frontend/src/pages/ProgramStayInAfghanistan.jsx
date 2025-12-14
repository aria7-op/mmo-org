import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';

const ProgramStayInAfghanistan = () => {
    return (
        <>
            <SEOHead page="programs" customMeta={{
                title: "Stay In Afghanistan Program - Mission Mind Organization | Reintegration Support",
                description: "Stay In Afghanistan program by Mission Mind Organization provides support and reintegration services for returnees and IDPs in Afghanistan.",
                keywords: "Stay In Afghanistan program support, Stay In Afghanistan reintegration programs, Stay In Afghanistan program MMO"
            }} />
            <HeaderV1 />
            <Breadcrumb pageTitle="Stay In Afghanistan Program" breadcrumb="programs" />
            
            {/* Coming Soon Content */}
            <section className="pd-top-120 pd-bottom-120">
                <div className="container">
                    <div className="row align-items-center">
                        <div className="col-lg-12">
                            <div style={styles.comingSoonContainer}>
                                <h2 style={styles.comingSoonTitle}>Coming Soon</h2>
                                <p style={styles.comingSoonSubtitle}>
                                    We're preparing detailed information about the Stay In Afghanistan Program. 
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

export default ProgramStayInAfghanistan;



