import React from 'react';

const ComingSoonSection = ({ title }) => {
    return (
        <section className="pd-top-120 pd-bottom-120">
            <div className="container">
                <div className="row align-items-center">
                    <div className="col-lg-12">
                        <div style={styles.comingSoonContainer}>
                            <h2 style={styles.comingSoonTitle}>Coming Soon</h2>
                            <p style={styles.comingSoonSubtitle}>
                                We're preparing detailed information about {title}. 
                                <br />
                                Please check back soon!
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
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

export default ComingSoonSection;



