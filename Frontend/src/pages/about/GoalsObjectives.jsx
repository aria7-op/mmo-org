import React, { useState, useEffect } from 'react';
import HeaderV1 from '../../components/header/HeaderV1';
import Breadcrumb from '../../components/breadcrumb/Breadcrumb';
import Footer from '../../components/footer/Footer';
import SEOHead from '../../components/seo/SEOHead';
import { useTranslation } from 'react-i18next';

const GoalsObjectives = () => {
    const { t, i18n } = useTranslation();
    const [goalsData, setGoalsData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchGoalsData();
    }, [i18n.language]);

    const fetchGoalsData = async () => {
        try {
            setLoading(true);
            const response = await fetch('/bck/about/goals-objectives');
            const result = await response.json();
            
            if (result.success) {
                setGoalsData(result.data);
            } else {
                setError('Failed to load goals data');
            }
        } catch (err) {
            setError('Error loading goals data');
            console.error('Error fetching goals data:', err);
        } finally {
            setLoading(false);
        }
    };

    const getLocalizedText = (field) => {
        if (!goalsData || !field) return '';
        const currentLang = i18n.language;
        return field[currentLang] || field.en || '';
    };

    if (loading) {
        return (
            <>
                <SEOHead page="goals-objectives" />
                <HeaderV1 />
                <Breadcrumb 
                    pageTitle={t('pages.goalsObjectives.pageTitle', 'Goals & Objectives')} 
                    breadcrumb={t('pages.goalsObjectives.breadcrumb', 'About / Goals & Objectives')} 
                />
                <div className="page-content" style={{ padding: '80px 0', minHeight: '600px', backgroundColor: '#f8fafc' }}>
                    <div className="container">
                        <div className="text-center">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">{t('common.loading', 'Loading...')}</span>
                            </div>
                            <p className="mt-3">{t('pages.goalsObjectives.loading', 'Loading goals & objectives...')}</p>
                        </div>
                    </div>
                </div>
                <Footer />
            </>
        );
    }

    if (error || !goalsData) {
        return (
            <>
                <SEOHead page="goals-objectives" />
                <HeaderV1 />
                <Breadcrumb 
                    pageTitle={t('pages.goalsObjectives.pageTitle', 'Goals & Objectives')} 
                    breadcrumb={t('pages.goalsObjectives.breadcrumb', 'About / Goals & Objectives')} 
                />
                <div className="page-content" style={{ padding: '80px 0', minHeight: '600px', backgroundColor: '#f8fafc' }}>
                    <div className="container">
                        <div className="text-center">
                            <div className="alert alert-warning" role="alert">
                                {error || t('pages.goalsObjectives.dataUnavailable', 'Goals & objectives data not available')}
                            </div>
                        </div>
                    </div>
                </div>
                <Footer />
            </>
        );
    }

    return (
        <>
            <SEOHead page="goals-objectives" />
            <HeaderV1 />
            <Breadcrumb 
                pageTitle={getLocalizedText(goalsData.title) || t('pages.goalsObjectives.pageTitle', 'Goals & Objectives')} 
                breadcrumb={t('pages.goalsObjectives.breadcrumb', 'About / Goals & Objectives')} 
            />
            
            <div className="page-content" style={{ 
                padding: '80px 0',
                minHeight: '600px',
                backgroundColor: '#f8fafc'
            }}>
                <div className="container">
                    <div className="row">
                        <div className="col-lg-12">
                            <div style={{
                                backgroundColor: 'white',
                                padding: '50px',
                                borderRadius: '12px',
                                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)'
                            }}>
                                {/* Hero Image */}
                                {goalsData.heroImageUrl && (
                                    <div style={{ marginBottom: '40px', textAlign: 'center' }}>
                                        <img 
                                            src={goalsData.heroImageUrl} 
                                            alt={getLocalizedText(goalsData.title) || "Goals & Objectives"}
                                            style={{
                                                width: '100%',
                                                maxWidth: '800px',
                                                height: 'auto',
                                                borderRadius: '8px',
                                                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.12)'
                                            }}
                                        />
                                    </div>
                                )}

                                <h1 style={{
                                    color: '#2c3e50',
                                    fontSize: '42px',
                                    fontWeight: '700',
                                    marginBottom: '20px',
                                    textAlign: 'center',
                                    fontFamily: 'Arial, sans-serif'
                                }}>
                                    {getLocalizedText(goalsData.title)}
                                </h1>
                                
                                {goalsData.subtitle && (
                                    <h2 style={{
                                        color: '#667eea',
                                        fontSize: '20px',
                                        fontWeight: '500',
                                        marginBottom: '30px',
                                        textAlign: 'center',
                                        fontFamily: 'Arial, sans-serif'
                                    }}>
                                        {getLocalizedText(goalsData.subtitle)}
                                    </h2>
                                )}
                                
                                {/* Introduction */}
                                {goalsData.introduction && (
                                    <div style={{
                                        fontSize: '18px',
                                        lineHeight: '1.6',
                                        color: '#6c757d',
                                        textAlign: 'center',
                                        maxWidth: '800px',
                                        margin: '0 auto 40px auto'
                                    }}>
                                        <div dangerouslySetInnerHTML={{ 
                                            __html: getLocalizedText(goalsData.introduction) 
                                        }} />
                                    </div>
                                )}
                                
                                {/* Strategic Goals */}
                                {goalsData.strategicGoals && goalsData.strategicGoals.length > 0 && (
                                    <div style={{
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                                        gap: '30px',
                                        marginTop: '40px'
                                    }}>
                                        {goalsData.strategicGoals.map((goal, index) => (
                                            <div key={index} style={{
                                                padding: '25px',
                                                backgroundColor: '#f8f9fa',
                                                borderRadius: '8px',
                                                border: '1px solid #e9ecef',
                                                borderLeft: `4px solid ${goal.color || '#667eea'}`
                                            }}>
                                                <h3 style={{
                                                    color: '#0a4f9d',
                                                    fontSize: '20px',
                                                    fontWeight: '600',
                                                    marginBottom: '15px'
                                                }}>
                                                    {goal.icon && <i className={`fas ${goal.icon} me-2`}></i>}
                                                    {getLocalizedText(goal.title)}
                                                </h3>
                                                <p style={{
                                                    fontSize: '16px',
                                                    lineHeight: '1.6',
                                                    color: '#6c757d',
                                                    margin: 0
                                                }}>
                                                    {getLocalizedText(goal.description)}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                
                                {/* Objectives */}
                                {goalsData.objectives && goalsData.objectives.length > 0 && (
                                    <div style={{ marginTop: '50px' }}>
                                        <h3 style={{
                                            color: '#0a4f9d',
                                            fontSize: '28px',
                                            fontWeight: '600',
                                            marginBottom: '30px',
                                            textAlign: 'center'
                                        }}>
                                            {t('pages.goalsObjectives.objectives.title', 'Our Objectives')}
                                        </h3>
                                        <div style={{
                                            display: 'grid',
                                            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                                            gap: '20px'
                                        }}>
                                            {goalsData.objectives.map((objective, index) => (
                                                <div key={index} style={{
                                                    padding: '20px',
                                                    backgroundColor: '#fff',
                                                    borderRadius: '8px',
                                                    border: '1px solid #e9ecef',
                                                    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.05)'
                                                }}>
                                                    <h4 style={{
                                                        color: '#2c3e50',
                                                        fontSize: '16px',
                                                        fontWeight: '600',
                                                        marginBottom: '10px'
                                                    }}>
                                                        {getLocalizedText(objective.title)}
                                                    </h4>
                                                    <p style={{
                                                        fontSize: '14px',
                                                        lineHeight: '1.5',
                                                        color: '#6c757d',
                                                        margin: '0 0 10px 0'
                                                    }}>
                                                        {getLocalizedText(objective.description)}
                                                    </p>
                                                    {objective.timeline && (
                                                        <div style={{
                                                            fontSize: '12px',
                                                            color: '#667eea',
                                                            fontWeight: '500'
                                                        }}>
                                                            <i className="fas fa-clock me-1"></i>
                                                            {objective.timeline}
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                
                                {/* Impact Metrics */}
                                {goalsData.impactMetrics && goalsData.impactMetrics.length > 0 && (
                                    <div style={{
                                        marginTop: '50px',
                                        padding: '30px',
                                        backgroundColor: '#e3f2fd',
                                        borderRadius: '8px',
                                        textAlign: 'center'
                                    }}>
                                        <h3 style={{
                                            color: '#0a4f9d',
                                            fontSize: '24px',
                                            fontWeight: '600',
                                            marginBottom: '20px'
                                        }}>
                                            {t('pages.goalsObjectives.impactMetrics.title', 'Our Impact Metrics')}
                                        </h3>
                                        <div style={{
                                            display: 'flex',
                                            justifyContent: 'space-around',
                                            flexWrap: 'wrap',
                                            gap: '20px'
                                        }}>
                                            {goalsData.impactMetrics.map((metric, index) => (
                                                <div key={index} style={{ textAlign: 'center' }}>
                                                    <div style={{
                                                        fontSize: '36px',
                                                        fontWeight: '700',
                                                        color: metric.color || '#667eea',
                                                        marginBottom: '10px'
                                                    }}>{metric.value}</div>
                                                    <div style={{ fontSize: '16px', color: '#6c757d' }}>
                                                        {getLocalizedText(metric.metric)}
                                                    </div>
                                                    {metric.unit && (
                                                        <div style={{ fontSize: '14px', color: '#868e96' }}>
                                                            {getLocalizedText(metric.unit)}
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Additional Images */}
                                {goalsData.images && goalsData.images.length > 0 && (
                                    <div style={{ marginTop: '40px' }}>
                                        <h3 style={{
                                            color: '#0a4f9d',
                                            fontSize: '20px',
                                            fontWeight: '600',
                                            marginBottom: '20px',
                                            textAlign: 'center'
                                        }}>
                                            {t('gallery.title', 'Gallery')}
                                        </h3>
                                        <div style={{
                                            display: 'grid',
                                            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                                            gap: '20px'
                                        }}>
                                            {goalsData.images.map((image, index) => (
                                                <div key={index}>
                                                    <img 
                                                        src={image.fullUrl || image.url} 
                                                        alt={getLocalizedText(image.alt) || `Goals image ${index + 1}`}
                                                        style={{
                                                            width: '100%',
                                                            height: '150px',
                                                            objectFit: 'cover',
                                                            borderRadius: '8px',
                                                            boxShadow: '0 4px 10px rgba(0, 0, 0, 0.1)'
                                                        }}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <Footer />
        </>
    );
};

export default GoalsObjectives;
