import { motion } from 'framer-motion';
import { HashLink as Link } from 'react-router-hash-link';
import React from 'react';
import { useTranslation } from 'react-i18next';

const SingleHeroSlider = ({ slider }) => {
    const { t, i18n } = useTranslation();
    const { thumb, id, fullImageUrl, subTitleOverride, titleOverride, btn1Override, btn2Override, btn1Url, btn2Url, apiBased } = slider;

    // Get RTL languages
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';

    // Get translation keys based on slider ID
    const translationKey = `homepage.hero.slider${id}`;

    const subTitle = apiBased ? (subTitleOverride ?? '') : (subTitleOverride || t(`${translationKey}.subTitle`));
    const title = apiBased ? (titleOverride ?? '') : (titleOverride || t(`${translationKey}.title`));
    const btn1 = apiBased ? (btn1Override ?? '') : (btn1Override || t(`${translationKey}.btn1`));
    const btn2 = apiBased ? (btn2Override ?? '') : (btn2Override || t(`${translationKey}.btn2`));

    // Handle image loading error
    const handleImageError = (e) => {
        console.error('Image failed to load:', fullImageUrl);
        // Fallback to placeholder
        e.target.style.backgroundImage = 'url(/img/placeholder-hero.jpg)';
    };

    return (
        <>
            <div
                className={`single-slide ${isRTL ? 'rtl-direction' : ''}`}
                style={{
                    backgroundImage: `url(${fullImageUrl || '/img/placeholder-hero.jpg'})`,
                    direction: isRTL ? 'rtl' : 'ltr'
                }}
                onError={handleImageError}
            >
                <div className="slider-overlay"></div>
                <div className={`slider-wraper ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
                    <div className={`slider-text ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
                        <div className="slider-inner">
                            <motion.div
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6 }}
                            >
                                <h2 style={{
                                    fontSize: '20px',
                                    fontWeight: '600',
                                    color: '#fff',
                                    textTransform: 'uppercase',
                                    letterSpacing: '3px',
                                    marginBottom: '15px',
                                    textShadow: '0 2px 4px rgba(0,0,0,0.3)'
                                }}>{subTitle}</h2>
                            </motion.div>
                            <motion.div
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.2 }}
                            >
                                <h1 style={{
                                    fontSize: 'clamp(40px, 8vw, 72px)',
                                    fontWeight: '900',
                                    color: '#fff',
                                    lineHeight: '1.1',
                                    marginBottom: '30px',
                                    textShadow: '0 4px 10px rgba(0,0,0,0.3)'
                                }}>{title}</h1>
                            </motion.div>
                        </div>
                        <motion.div
                            initial={{ opacity: 0, y: -30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.4 }}
                        >
                            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', gap: '15px' }}>
                                <li>
                                    <Link to="/donation#" style={{
                                        backgroundColor: '#0f68bb',
                                        color: '#fff',
                                        padding: '16px 35px',
                                        borderRadius: '50px',
                                        textDecoration: 'none',
                                        fontWeight: '700',
                                        textTransform: 'uppercase',
                                        display: 'inline-block',
                                        boxShadow: '0 10px 20px rgba(15, 104, 187, 0.3)',
                                        transition: 'all 0.3s ease'
                                    }}
                                        onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 15px 30px rgba(15, 104, 187, 0.4)'; }}
                                        onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 10px 20px rgba(15, 104, 187, 0.3)'; }}
                                    >{btn1}</Link>
                                </li>
                                <li>
                                    <Link to="/contact#" style={{
                                        backgroundColor: 'transparent',
                                        color: '#fff',
                                        padding: '16px 35px',
                                        borderRadius: '50px',
                                        textDecoration: 'none',
                                        fontWeight: '700',
                                        textTransform: 'uppercase',
                                        display: 'inline-block',
                                        border: '2px solid #fff',
                                        transition: 'all 0.3s ease'
                                    }}
                                        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#fff'; e.currentTarget.style.color = '#0f68bb'; }}
                                        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#fff'; }}
                                    >{btn2}</Link>
                                </li>
                            </ul>
                        </motion.div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default SingleHeroSlider;