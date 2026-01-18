import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import { useTranslation } from 'react-i18next';

const ProgramStayInAfghanistan = () => {
    const { t } = useTranslation();
    
    const programData = {
        title: t('programs.stayInAfghanistan.pageTitle', 'Stay in Afghanistan'),
        description: t('programs.stayInAfghanistan.subtitle', 'Supporting sustainable development and community resilience in Afghanistan'),
        overview: t('programs.stayInAfghanistan.overview', 'The Stay in Afghanistan program is dedicated to fostering sustainable development, community resilience, and economic empowerment within Afghanistan. Through comprehensive initiatives focused on education, healthcare, livelihood development, and infrastructure support, we work to create lasting positive change and encourage communities to build a prosperous future within their homeland.'),
        features: [
            {
                icon: 'fas fa-home',
                title: t('programs.stayInAfghanistan.features.communityResilience', 'Community Resilience'),
                description: t('programs.stayInAfghanistan.features.communityResilienceDesc', 'Building strong, self-sufficient communities capable of withstanding challenges')
            },
            {
                icon: 'fas fa-graduation-cap',
                title: t('programs.stayInAfghanistan.features.education', 'Education & Training'),
                description: t('programs.stayInAfghanistan.features.educationDesc', 'Providing quality education and vocational training opportunities')
            },
            {
                icon: 'fas fa-heartbeat',
                title: t('programs.stayInAfghanistan.features.healthcare', 'Healthcare Support'),
                description: t('programs.stayInAfghanistan.features.healthcareDesc', 'Improving access to essential healthcare services and medical facilities')
            },
            {
                icon: 'fas fa-briefcase',
                title: t('programs.stayInAfghanistan.features.livelihood', 'Livelihood Development'),
                description: t('programs.stayInAfghanistan.features.livelihoodDesc', 'Creating sustainable economic opportunities and job creation')
            }
        ],
        impacts: [
            { number: '50,000+', label: t('programs.stayInAfghanistan.impacts.beneficiaries', 'Beneficiaries') },
            { number: '200+', label: t('programs.stayInAfghanistan.impacts.communities', 'Communities') },
            { number: '85%', label: t('programs.stayInAfghanistan.impacts.retention', 'Retention Rate') },
            { number: '30+', label: t('programs.stayInAfghanistan.impacts.projects', 'Active Projects') }
        ],
        readMoreLink: '#',
        logoUrl: '/img/logo/logo.png',
        backgroundImage: '/img/background/acdo-what-we-do-hero-bg.jpg'
    };
    
    return (
        <>
            <style>{`
                .program-landing {
                    min-height: 100vh;
                    background: #ffffff;
                    color: #333;
                    position: relative;
                }
                
                .program-content {
                    position: relative;
                    z-index: 2;
                    max-width: 1200px;
                    margin: 0 auto;
                    padding: 80px 20px 40px;
                }
                
                .program-header {
                    text-align: center;
                    margin-bottom: 60px;
                    animation: fadeInUp 1s ease-out;
                }
                
                .program-logo {
                    width: 120px;
                    height: 120px;
                    background: transparent;
                    border-radius: 20px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0 auto 30px;
                    box-shadow: 0 15px 30px rgba(0, 0, 0, 0.15);
                    border: 2px solid rgba(15, 104, 187, 0.1);
                    overflow: visible;
                }
                
                .program-logo:hover {
                    transform: translateY(-8px) scale(1.05);
                    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
                }
                
                .program-logo img {
                    max-width: 75px;
                    max-height: 75px;
                    object-fit: contain;
                    filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
                }
                
                .program-title {
                    font-size: 48px;
                    font-weight: 900;
                    margin-bottom: 20px;
                    line-height: 1.1;
                    background: linear-gradient(135deg, #0f68bb 0%, #0d5ba0 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                    letter-spacing: -0.5px;
                }
                
                .program-subtitle {
                    font-size: 18px;
                    font-weight: 300;
                    margin-bottom: 30px;
                    opacity: 0.8;
                    max-width: 800px;
                    margin-left: auto;
                    margin-right: auto;
                    line-height: 1.6;
                    color: #666;
                }
                
                .program-overview {
                    background: linear-gradient(135deg, rgba(15, 104, 187, 0.05), rgba(13, 91, 160, 0.02));
                    backdrop-filter: blur(20px);
                    border-radius: 20px;
                    padding: 40px;
                    margin-bottom: 60px;
                    border: 1px solid rgba(15, 104, 187, 0.1);
                    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
                    animation: fadeInUp 1.2s ease-out 0.2s both;
                }
                
                .overview-title {
                    font-size: 24px;
                    font-weight: 700;
                    margin-bottom: 20px;
                    color: #0f68bb;
                    letter-spacing: 0.5px;
                }
                
                .overview-text {
                    font-size: 16px;
                    line-height: 1.7;
                    color: #555;
                }
                
                .program-features {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                    gap: 30px;
                    margin-bottom: 60px;
                }
                
                .feature-card {
                    background: linear-gradient(135deg, rgba(15, 104, 187, 0.03), rgba(13, 91, 160, 0.01));
                    backdrop-filter: blur(15px);
                    border-radius: 16px;
                    padding: 30px 25px;
                    border: 1px solid rgba(15, 104, 187, 0.08);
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
                    transform: translateY(-10px) scale(1.02);
                    box-shadow: 0 20px 40px rgba(15, 104, 187, 0.15);
                    border-color: rgba(15, 104, 187, 0.2);
                }
                
                .feature-icon {
                    width: 60px;
                    height: 60px;
                    background: linear-gradient(135deg, #f5b51e 0%, #f5a500 50%, #f59000 100%);
                    border-radius: 16px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-bottom: 20px;
                    font-size: 24px;
                    color: #0f68bb;
                    box-shadow: 0 8px 20px rgba(245, 181, 30, 0.4);
                    transition: all 0.3s ease;
                }
                
                .feature-card:hover .feature-icon {
                    transform: rotate(5deg) scale(1.1);
                    box-shadow: 0 15px 35px rgba(245, 181, 30, 0.6);
                }
                
                .feature-title {
                    font-size: 18px;
                    font-weight: 700;
                    margin-bottom: 15px;
                    color: #0f68bb;
                    letter-spacing: 0.3px;
                }
                
                .feature-description {
                    font-size: 14px;
                    line-height: 1.6;
                    color: #666;
                }
                
                .program-impacts {
                    background: linear-gradient(135deg, rgba(245, 181, 30, 0.08), rgba(245, 181, 30, 0.03));
                    border-radius: 20px;
                    padding: 40px;
                    margin-bottom: 60px;
                    border: 1px solid rgba(245, 181, 30, 0.15);
                    box-shadow: 0 10px 25px rgba(245, 181, 30, 0.1);
                    animation: fadeInUp 1.6s ease-out 0.6s both;
                }
                
                .impacts-title {
                    font-size: 28px;
                    font-weight: 800;
                    margin-bottom: 30px;
                    text-align: center;
                    color: #0f68bb;
                    letter-spacing: 1px;
                }
                
                .impacts-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                    gap: 25px;
                }
                
                .impact-item {
                    text-align: center;
                    padding: 25px 15px;
                    background: rgba(15, 104, 187, 0.03);
                    border-radius: 12px;
                    transition: all 0.3s ease;
                    border: 1px solid rgba(15, 104, 187, 0.08);
                }
                
                .impact-item:hover {
                    transform: translateY(-5px);
                    background: rgba(15, 104, 187, 0.06);
                    box-shadow: 0 10px 25px rgba(15, 104, 187, 0.1);
                }
                
                .impact-number {
                    font-size: 36px;
                    font-weight: 900;
                    color: #f5b51e;
                    margin-bottom: 12px;
                    display: block;
                    line-height: 1;
                }
                
                .impact-label {
                    font-size: 13px;
                    color: #666;
                    font-weight: 600;
                    letter-spacing: 0.2px;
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
                title: `${programData.title} - Mission Mind Organization`,
                description: programData.description,
                keywords: `Stay in Afghanistan, MMO, community development, resilience, Afghanistan`
            }} />
            <HeaderV1 />
            <Breadcrumb 
                pageTitle={programData.title} 
                breadcrumb={t('programs.breadcrumb', 'Programs')} 
                backgroundImage={programData.backgroundImage}
                pageName="/programs/stay-in-afghanistan" 
            />
            
            <div className="program-landing">
                <div className="program-content">
                    {/* Header Section */}
                    <div className="program-header">
                        <div className="program-logo">
                            <img src={programData.logoUrl} alt={programData.title} />
                        </div>
                        <h1 className="program-title">{programData.title}</h1>
                        <p className="program-subtitle">{programData.description}</p>
                    </div>

                    {/* Overview Section */}
                    <div className="program-overview">
                        <h2 className="overview-title">Program Overview</h2>
                        <div className="overview-text">
                            {programData.overview}
                        </div>
                    </div>

                    {/* Features Section */}
                    <div className="program-features">
                        {programData.features.map((feature, index) => (
                            <div className="feature-card" key={index}>
                                <div className="feature-icon">
                                    <i className={feature.icon}></i>
                                </div>
                                <h3 className="feature-title">{feature.title}</h3>
                                <p className="feature-description">{feature.description}</p>
                            </div>
                        ))}
                    </div>

                    {/* Impact Section */}
                    <div className="program-impacts">
                        <h2 className="impacts-title">Our Impact</h2>
                        <div className="impacts-grid">
                            {programData.impacts.map((impact, index) => (
                                <div className="impact-item" key={index}>
                                    <div className="impact-number">{impact.number}</div>
                                    <div className="impact-label">{impact.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </>
    );
};

export default ProgramStayInAfghanistan;
