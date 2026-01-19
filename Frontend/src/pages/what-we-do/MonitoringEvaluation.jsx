import React from 'react';
import HeaderV1 from '../../components/header/HeaderV1';
import Breadcrumb from '../../components/breadcrumb/Breadcrumb';
import Footer from '../../components/footer/Footer';
import SEOHead from '../../components/seo/SEOHead';
import { useTranslation } from 'react-i18next';
import './MonitoringEvaluation.css';

const MonitoringEvaluation = () => {
    const { t } = useTranslation();

    return (
        <>
            <SEOHead page="monitoring-evaluation" />
            <HeaderV1 />
            <Breadcrumb 
                pageTitle={t('pages.monitoringEvaluation.pageTitle', 'Monitoring & Evaluation')} 
                breadcrumb={t('pages.monitoringEvaluation.breadcrumb', 'What We Do / Monitoring & Evaluation')} 
            />
            
            <section className="page-content">
                <div className="container">
                    <div className="row">
                        <div className="col-12">
                            <article className="me-content-card">
                                <header className="me-header">
                                    <h1 className="me-title">
                                        {t('pages.monitoringEvaluation.title', 'Monitoring & Evaluation')}
                                    </h1>
                                    <div className="me-intro">
                                        <p>
                                            {t('pages.monitoringEvaluation.intro', 'Our Monitoring & Evaluation (M&E) system ensures accountability, measures impact, and guides program improvement. We use data-driven approaches to assess effectiveness and ensure our programs deliver meaningful results for communities across Afghanistan.')}
                                        </p>
                                    </div>
                                </header>
                                
                                <div className="me-features-grid">
                                    <div className="me-feature-card performance">
                                        <div className="me-card-icon">
                                            <i className="fas fa-chart-line"></i>
                                        </div>
                                        <h3>{t('pages.monitoringEvaluation.features.performance.title', 'Performance Monitoring')}</h3>
                                        <p>
                                            {t('pages.monitoringEvaluation.features.performance.description', 'Regular monitoring of program activities, outputs, and outcomes to ensure implementation quality and timely identification of issues.')}
                                        </p>
                                    </div>
                                    
                                    <div className="me-feature-card impact">
                                        <div className="me-card-icon">
                                            <i className="fas fa-bullseye"></i>
                                        </div>
                                        <h3>{t('pages.monitoringEvaluation.features.impact.title', 'Impact Assessment')}</h3>
                                        <p>
                                            {t('pages.monitoringEvaluation.features.impact.description', 'Systematic assessment of program effects on communities, measuring changes in knowledge, behavior, and living conditions.')}
                                        </p>
                                    </div>
                                    
                                    <div className="me-feature-card data">
                                        <div className="me-card-icon">
                                            <i className="fas fa-database"></i>
                                        </div>
                                        <h3>{t('pages.monitoringEvaluation.features.dataCollection.title', 'Data Collection')}</h3>
                                        <p>
                                            {t('pages.monitoringEvaluation.features.dataCollection.description', 'Systematic gathering of quantitative and qualitative data through surveys, interviews, observations, and program records.')}
                                        </p>
                                    </div>
                                    
                                    <div className="me-feature-card reporting">
                                        <div className="me-card-icon">
                                            <i className="fas fa-file-alt"></i>
                                        </div>
                                        <h3>{t('pages.monitoringEvaluation.features.reporting.title', 'Reporting & Learning')}</h3>
                                        <p>
                                            {t('pages.monitoringEvaluation.features.reporting.description', 'Regular reporting to stakeholders and documentation of lessons learned to improve future program design and implementation.')}
                                        </p>
                                    </div>
                                </div>
                                
                                <div className="me-framework-section">
                                    <div className="me-framework-header">
                                        <h3>{t('pages.monitoringEvaluation.framework.title', 'M&E Framework')}</h3>
                                        <p>{t('pages.monitoringEvaluation.framework.description', 'Our comprehensive monitoring and evaluation framework ensures accountability and impact measurement')}</p>
                                    </div>
                                    <div className="me-stats-grid">
                                        <div className="me-stat-item reports">
                                            <div className="me-stat-number">100+</div>
                                            <div className="me-stat-label">{t('pages.monitoringEvaluation.stats.reports', 'Annual Reports')}</div>
                                        </div>
                                        <div className="me-stat-item datapoints">
                                            <div className="me-stat-number">50K+</div>
                                            <div className="me-stat-label">{t('pages.monitoringEvaluation.stats.dataPoints', 'Data Points')}</div>
                                        </div>
                                        <div className="me-stat-item accuracy">
                                            <div className="me-stat-number">95%</div>
                                            <div className="me-stat-label">{t('pages.monitoringEvaluation.stats.accuracy', 'Accuracy Rate')}</div>
                                        </div>
                                        <div className="me-stat-item monitoring">
                                            <div className="me-stat-number">24/7</div>
                                            <div className="me-stat-label">{t('pages.monitoringEvaluation.stats.monitoring', 'Real-time Monitoring')}</div>
                                        </div>
                                    </div>
                                </div>
                            </article>
                        </div>
                    </div>
                </div>
            </section>
            
            <Footer />
        </>
    );
};

export default MonitoringEvaluation;
