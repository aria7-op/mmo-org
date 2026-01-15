import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import HeaderV1 from '../header/HeaderV1';
import Breadcrumb from '../breadcrumb/Breadcrumb';
import Footer from '../footer/Footer';
import SEOHead from '../seo/SEOHead';
import { useTranslation } from 'react-i18next';
import { getImageUrlFromObject } from '../../utils/apiUtils';
import { LANGUAGE_MAPPING } from '../../config/api.config';
import { programService } from '../../services/programs.service';

const DynamicProgramPage = () => {
    const { t, i18n } = useTranslation();
    const { slug } = useParams();
    const [program, setProgram] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';

    useEffect(() => {
        const fetchProgram = async () => {
            try {
                setLoading(true);
                const data = await programService.getProgramBySlug(slug, i18n.language);
                setProgram(data.data);
            } catch (err) {
                console.error('Error fetching program:', err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProgram();
    }, [slug, i18n.language]);

    if (loading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '100vh',
                fontSize: '18px',
                color: '#666'
            }}>
                {t('common.loading', 'Loading...')}
            </div>
        );
    }

    if (error) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '100vh',
                fontSize: '18px',
                color: '#dc3545',
                flexDirection: 'column',
                gap: '20px'
            }}>
                <div>{t('common.error', 'Error')}</div>
                <div>{error}</div>
            </div>
        );
    }

    if (!program) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '100vh',
                fontSize: '18px',
                color: '#666'
            }}>
                {t('programs.notFound', 'Program not found')}
            </div>
        );
    }

    // Get localized content
    const langKey = LANGUAGE_MAPPING[i18n.language] || 'en';
    const title = program.title?.[langKey] || program.title?.en || program.title;
    const description = program.description?.[langKey] || program.description?.en || program.description;
    const overview = program.overview?.[langKey] || program.overview?.en || program.overview;
    const readMoreLink = program.readMoreLink?.[langKey] || program.readMoreLink?.en || '#';
    
    // Use program-specific logos based on slug
    const getProgramLogo = (slug) => {
        console.log('getProgramLogo called with slug:', slug); // Debug
        console.log('Slug type:', typeof slug); // Debug
        console.log('Slug trimmed:', slug?.trim()); // Debug
        const logoMap = {
            'sitc': '/img/sitc.jpeg',
            'tabaan': '/img/taaban.jpeg', // TABAAN specific logo
            'stay': '/img/logo/logo.png', // Default logo for Stay in Afghanistan
            'emergency-response': '/img/emergency.jpeg' // Emergency Response specific logo
        };
        const cleanSlug = slug?.trim().toLowerCase();
        console.log('Clean slug:', cleanSlug); // Debug
        console.log('Available keys:', Object.keys(logoMap)); // Debug
        const result = logoMap[cleanSlug] || logoMap['tabaan'] || '/img/logos/default-program.png'; // Force TABAAN as fallback
        console.log('Logo mapping result:', result); // Debug
        return result;
    };
    
    const logoUrl = slug === 'tabaan' ? '/img/taaban.jpeg' : getProgramLogo(slug); // Force TABAAN logo for testing
    console.log('Program slug:', slug); // Debug: what slug are we getting?
    console.log('Logo URL:', logoUrl); // Debug: what logo URL is being used?
    const backgroundImage = program.heroImage ? getImageUrlFromObject(program.heroImage) : `/img/background/acdo-program-${slug}-hero-bg.jpg`;

    return (
        <>
            <style>{`
                .program-landing {
                    min-height: 100vh;
                    background: linear-gradient(135deg, rgba(10, 79, 157, 0.95), rgba(8, 100, 212, 0.9)),
                              url(${backgroundImage});
                    background-size: cover;
                    background-position: center;
                    background-attachment: fixed;
                    color: white;
                    position: relative;
                }
                
                .program-landing::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0, 0, 0, 0.2);
                    z-index: 1;
                }
                
                .program-content {
                    position: relative;
                    z-index: 2;
                    max-width: 1200px;
                    margin: 0 auto;
                    padding: 100px 20px 60px;
                }
                
                .program-header {
                    text-align: center;
                    margin-bottom: 80px;
                    animation: fadeInUp 1s ease-out;
                }
                
                .program-logo {
                    width: 140px;
                    height: 140px;
                    background: transparent; // Remove white background
                    border-radius: 25px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0 auto 40px;
                    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
                    border: 3px solid rgba(255,255,255,0.2); // Light border
                    overflow: visible; // Ensure image is visible
                }
                
                .program-logo:hover {
                    transform: translateY(-10px) scale(1.05);
                    box-shadow: 0 30px 60px rgba(0, 0, 0, 0.4);
                }
                
                .program-logo img {
                    max-width: 90px;
                    max-height: 90px;
                    object-fit: contain;
                    filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.1));
                }
                
                .program-title {
                    font-size: 56px;
                    font-weight: 900;
                    margin-bottom: 25px;
                    text-shadow: 3px 3px 6px rgba(0, 0, 0, 0.4);
                    line-height: 1.1;
                    background: linear-gradient(135deg, #ffffff 0%, #f0f0f0 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                    letter-spacing: -1px;
                }
                
                .program-subtitle {
                    font-size: 22px;
                    font-weight: 300;
                    margin-bottom: 40px;
                    opacity: 0.95;
                    max-width: 900px;
                    margin-left: auto;
                    margin-right: auto;
                    line-height: 1.6;
                    text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
                }
                
                .program-overview {
                    background: linear-gradient(135deg, rgba(255, 255, 255, 0.15), rgba(255, 255, 255, 0.05));
                    backdrop-filter: blur(20px);
                    border-radius: 25px;
                    padding: 50px;
                    margin-bottom: 80px;
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    box-shadow: 0 15px 35px rgba(0, 0, 0, 0.2);
                    animation: fadeInUp 1.2s ease-out 0.2s both;
                }
                
                .overview-title {
                    font-size: 28px;
                    font-weight: 700;
                    margin-bottom: 25px;
                    color: #f5b51e;
                    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
                    letter-spacing: 0.5px;
                }
                
                .overview-text {
                    font-size: 18px;
                    line-height: 1.8;
                    opacity: 0.95;
                    text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.2);
                }
                
                .program-features {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
                    gap: 40px;
                    margin-bottom: 80px;
                }
                
                .feature-card {
                    background: linear-gradient(135deg, rgba(255, 255, 255, 0.12), rgba(255, 255, 255, 0.03));
                    backdrop-filter: blur(15px);
                    border-radius: 20px;
                    padding: 40px 35px;
                    border: 1px solid rgba(255, 255, 255, 0.15);
                    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                    animation: fadeInUp 1.4s ease-out 0.4s both;
                    position: relative;
                    overflow: hidden;
                }
                
                .feature-card::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    height: 4px;
                    background: linear-gradient(90deg, #f5b51e, #f5a500, #f59000);
                    transform: scaleX(0);
                    transition: transform 0.4s ease;
                }
                
                .feature-card:hover::before {
                    transform: scaleX(1);
                }
                
                .feature-card:hover {
                    transform: translateY(-15px) scale(1.02);
                    box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
                    border-color: rgba(245, 181, 30, 0.3);
                }
                
                .feature-icon {
                    width: 70px;
                    height: 70px;
                    background: linear-gradient(135deg, #f5b51e 0%, #f5a500 50%, #f59000 100%);
                    border-radius: 20px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-bottom: 25px;
                    font-size: 28px;
                    color: #0A4F9D;
                    box-shadow: 0 10px 25px rgba(245, 181, 30, 0.4);
                    transition: all 0.3s ease;
                }
                
                .feature-card:hover .feature-icon {
                    transform: rotate(5deg) scale(1.1);
                    box-shadow: 0 15px 35px rgba(245, 181, 30, 0.6);
                }
                
                .feature-title {
                    font-size: 20px;
                    font-weight: 700;
                    margin-bottom: 18px;
                    color: #ffffff;
                    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
                    letter-spacing: 0.3px;
                }
                
                .feature-description {
                    font-size: 16px;
                    line-height: 1.7;
                    opacity: 0.9;
                    text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.2);
                }
                
                .program-impacts {
                    background: linear-gradient(135deg, rgba(245, 181, 30, 0.15), rgba(245, 181, 30, 0.05));
                    border-radius: 25px;
                    padding: 50px;
                    margin-bottom: 80px;
                    border: 1px solid rgba(245, 181, 30, 0.25);
                    box-shadow: 0 15px 35px rgba(245, 181, 30, 0.2);
                    animation: fadeInUp 1.6s ease-out 0.6s both;
                }
                
                .impacts-title {
                    font-size: 32px;
                    font-weight: 800;
                    margin-bottom: 40px;
                    text-align: center;
                    color: #f5b51e;
                    text-shadow: 3px 3px 6px rgba(0, 0, 0, 0.4);
                    letter-spacing: 1px;
                }
                
                .impacts-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
                    gap: 30px;
                }
                
                .impact-item {
                    text-align: center;
                    padding: 30px 20px;
                    background: rgba(255, 255, 255, 0.08);
                    border-radius: 15px;
                    transition: all 0.3s ease;
                    border: 1px solid rgba(255, 255, 255, 0.1);
                }
                
                .impact-item:hover {
                    transform: translateY(-5px);
                    background: rgba(255, 255, 255, 0.12);
                    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
                }
                
                .impact-number {
                    font-size: 42px;
                    font-weight: 900;
                    color: #f5b51e;
                    margin-bottom: 15px;
                    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
                    display: block;
                    line-height: 1;
                }
                
                .impact-label {
                    font-size: 15px;
                    opacity: 0.9;
                    font-weight: 600;
                    text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.2);
                    letter-spacing: 0.2px;
                }
                
                .read-more-section {
                    text-align: center;
                    margin-top: 80px;
                    animation: fadeInUp 1.8s ease-out 0.8s both;
                }
                
                .read-more-btn {
                    background: linear-gradient(135deg, #f5b51e 0%, #f5a500 50%, #f59000 100%);
                    color: #0A4F9D;
                    border: none;
                    padding: 22px 50px;
                    border-radius: 60px;
                    font-size: 18px;
                    font-weight: 800;
                    cursor: pointer;
                    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                    text-decoration: none;
                    display: inline-flex;
                    align-items: center;
                    gap: 15px;
                    box-shadow: 0 15px 35px rgba(245, 181, 30, 0.4);
                    text-transform: uppercase;
                    letter-spacing: 1px;
                    position: relative;
                    overflow: hidden;
                }
                
                .read-more-btn::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: -100%;
                    width: 100%;
                    height: 100%;
                    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
                    transition: left 0.6s ease;
                }
                
                .read-more-btn:hover::before {
                    left: 100%;
                }
                
                .read-more-btn:hover {
                    transform: translateY(-8px) scale(1.05);
                    box-shadow: 0 25px 50px rgba(245, 181, 30, 0.6);
                    background: linear-gradient(135deg, #f5a500 0%, #f59000 50%, #e67e00 100%);
                }
                
                .read-more-btn i {
                    font-size: 20px;
                    transition: transform 0.3s ease;
                }
                
                .read-more-btn:hover i {
                    transform: translateX(5px);
                }
                
                @keyframes fadeInUp {
                    from {
                        opacity: 0;
                        transform: translateY(40px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                
                @media (max-width: 768px) {
                    .program-content {
                        padding: 80px 15px 40px;
                    }
                    
                    .program-title {
                        font-size: 42px;
                    }
                    
                    .program-subtitle {
                        font-size: 18px;
                    }
                    
                    .program-overview {
                        padding: 30px 25px;
                    }
                    
                    .overview-title {
                        font-size: 24px;
                    }
                    
                    .overview-text {
                        font-size: 16px;
                    }
                    
                    .program-features {
                        grid-template-columns: 1fr;
                        gap: 25px;
                    }
                    
                    .feature-card {
                        padding: 30px 25px;
                    }
                    
                    .impacts-grid {
                        grid-template-columns: repeat(2, 1fr);
                        gap: 20px;
                    }
                    
                    .impact-number {
                        font-size: 36px;
                    }
                    
                    .read-more-btn {
                        padding: 18px 35px;
                        font-size: 16px;
                    }
                }
                
                @media (max-width: 480px) {
                    .program-logo {
                        width: 120px;
                        height: 120px;
                    }
                    
                    .program-logo img {
                        max-width: 70px;
                        max-height: 70px;
                    }
                    
                    .impacts-grid {
                        grid-template-columns: 1fr;
                    }
                }
            `}</style>

            <SEOHead page="programs" customMeta={{
                title: `${title} - Mission Mind Organization`,
                description: description,
                keywords: `${title}, Afghanistan, MMO, program, development`
            }} />
            <HeaderV1 />
            <Breadcrumb 
                pageTitle={title} 
                breadcrumb={t('programs.breadcrumb', 'Programs')} 
                backgroundImage={backgroundImage}
                pageName={`/programs/${slug}`} 
            />
            
            <div className="program-landing">
                <div className="program-content">
                    {/* Header Section */}
                    <div className="program-header">
                        <div className="program-logo">
                            <img src={logoUrl} alt={title} onLoad={() => console.log('Logo loaded successfully!')} onError={() => console.log('Logo failed to load!')} />
                        </div>
                        <h1 className="program-title">{title}</h1>
                        <p className="program-subtitle">{description}</p>
                    </div>

                    {/* Overview Section */}
                    <div className="program-overview">
                        <h2 className="overview-title">Program Overview</h2>
                        <div 
                            className="overview-text"
                            dangerouslySetInnerHTML={{ __html: overview }}
                        />
                    </div>

                    {/* Features Section */}
                    {program.features && program.features.length > 0 && (
                        <div className="program-features">
                            {program.features.map((feature, index) => (
                                <div className="feature-card" key={index}>
                                    <div className="feature-icon">
                                        <i className={feature.icon || 'fas fa-star'}></i>
                                    </div>
                                    <h3 className="feature-title">
                                        {feature.title?.[langKey] || feature.title?.en || feature.title}
                                    </h3>
                                    <p className="feature-description">
                                        {feature.description?.[langKey] || feature.description?.en || feature.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Impact Section */}
                    {program.impacts && program.impacts.length > 0 && (
                        <div className="program-impacts">
                            <h2 className="impacts-title">Our Impact</h2>
                            <div className="impacts-grid">
                                {program.impacts.map((impact, index) => (
                                    <div className="impact-item" key={index}>
                                        <div className="impact-number">
                                            {impact.number?.[langKey] || impact.number?.en || impact.number}
                                        </div>
                                        <div className="impact-label">
                                            {impact.label?.[langKey] || impact.label?.en || impact.label}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Read More Section */}
                    {readMoreLink && readMoreLink !== '#' && (
                        <div className="read-more-section">
                            <a href={readMoreLink} className="read-more-btn" target="_blank" rel="noopener noreferrer">
                                <span>Read More</span>
                                <i className="fas fa-arrow-right"></i>
                            </a>
                        </div>
                    )}
                </div>
            </div>
            <Footer />
        </>
    );
};

export default DynamicProgramPage;
