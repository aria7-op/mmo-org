import { motion } from 'framer-motion';
import { HashLink as Link } from 'react-router-hash-link';
import { useTranslation } from 'react-i18next';

const SingleHeroSlider = ({ slider }) => {
    const { t, i18n } = useTranslation();
    const { thumb, id } = slider;
    
    // Get RTL languages
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    
    // Get translation keys based on slider ID
    const translationKey = `homepage.hero.slider${id}`;
    
    const subTitle = t(`${translationKey}.subTitle`);
    const title = t(`${translationKey}.title`);
    const btn1 = t(`${translationKey}.btn1`);
    const btn2 = t(`${translationKey}.btn2`);

    return (
        <>
            <div 
                className={`single-slide ${isRTL ? 'rtl-direction' : ''}`} 
                style={{ 
                    backgroundImage: `url(img/slider/${thumb})`,
                    direction: isRTL ? 'rtl' : 'ltr'
                }}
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
                                <h2>{subTitle}</h2>
                            </motion.div>
                            <motion.div
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.2 }}
                            >
                                <h1>{title}</h1>
                            </motion.div>
                        </div>
                        <motion.div
                            initial={{ opacity: 0, y: -30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.4 }}
                        >
                            <ul>
                                <li><Link to="/donation#">{btn1}</Link></li>
                                <li><Link to="/contact#">{btn2}</Link></li>
                            </ul>
                        </motion.div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default SingleHeroSlider;