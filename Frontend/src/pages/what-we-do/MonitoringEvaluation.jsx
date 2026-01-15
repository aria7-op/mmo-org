import React from 'react';
import HeaderV1 from '../../components/header/HeaderV1';
import Breadcrumb from '../../components/breadcrumb/Breadcrumb';
import Footer from '../../components/footer/Footer';
import SEOHead from '../../components/seo/SEOHead';
import { useTranslation } from 'react-i18next';

const MonitoringEvaluation = () => {
    const { t } = useTranslation();

    return (
        <>
            <SEOHead page="monitoring-evaluation" />
            <HeaderV1 />
            <Breadcrumb 
                pageTitle="Monitoring & Evaluation" 
                breadcrumb="What We Do / Monitoring & Evaluation" 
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
                                <h1 style={{
                                    color: '#2c3e50',
                                    fontSize: '42px',
                                    fontWeight: '700',
                                    marginBottom: '40px',
                                    textAlign: 'center',
                                    fontFamily: 'Arial, sans-serif'
                                }}>
                                    Monitoring & Evaluation
                                </h1>
                                
                                <div style={{
                                    marginBottom: '40px',
                                    textAlign: 'center'
                                }}>
                                    <p style={{
                                        fontSize: '18px',
                                        lineHeight: '1.6',
                                        color: '#6c757d',
                                        maxWidth: '800px',
                                        margin: '0 auto 30px 0'
                                    }}>
                                        Our Monitoring & Evaluation (M&E) system ensures accountability, measures impact, 
                                        and guides program improvement. We use data-driven approaches to assess effectiveness 
                                        and ensure our programs deliver meaningful results for communities across Afghanistan.
                                    </p>
                                </div>
                                
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                                    gap: '30px',
                                    marginBottom: '40px'
                                }}>
                                    <div style={{
                                        padding: '30px',
                                        backgroundColor: '#f8f9fa',
                                        borderRadius: '8px',
                                        border: '1px solid #e9ecef',
                                        borderLeft: '4px solid #667eea'
                                    }}>
                                        <h3 style={{
                                            color: '#0a4f9d',
                                            fontSize: '20px',
                                            fontWeight: '600',
                                            marginBottom: '15px'
                                        }}>
                                            Performance Monitoring
                                        </h3>
                                        <p style={{
                                            fontSize: '16px',
                                            lineHeight: '1.6',
                                            color: '#6c757d',
                                            margin: 0
                                        }}>
                                            Regular monitoring of program activities, outputs, and outcomes to ensure implementation quality and timely identification of issues.
                                        </p>
                                    </div>
                                    
                                    <div style={{
                                        padding: '30px',
                                        backgroundColor: '#f8f9fa',
                                        borderRadius: '8px',
                                        border: '1px solid #e9ecef',
                                        borderLeft: '4px solid #28a745'
                                    }}>
                                        <h3 style={{
                                            color: '#0a4f9d',
                                            fontSize: '20px',
                                            fontWeight: '600',
                                            marginBottom: '15px'
                                        }}>
                                            Impact Assessment
                                        </h3>
                                        <p style={{
                                            fontSize: '16px',
                                            lineHeight: '1.6',
                                            color: '#6c757d',
                                            margin: 0
                                        }}>
                                            Systematic assessment of program effects on communities, measuring changes in knowledge, behavior, and living conditions.
                                        </p>
                                    </div>
                                    
                                    <div style={{
                                        padding: '30px',
                                        backgroundColor: '#f8f9fa',
                                        borderRadius: '8px',
                                        border: '1px solid #e9ecef',
                                        borderLeft: '4px solid #ffc107'
                                    }}>
                                        <h3 style={{
                                            color: '#0a4f9d',
                                            fontSize: '20px',
                                            fontWeight: '600',
                                            marginBottom: '15px'
                                        }}>
                                            Data Collection
                                        </h3>
                                        <p style={{
                                            fontSize: '16px',
                                            lineHeight: '1.6',
                                            color: '#6c757d',
                                            margin: 0
                                        }}>
                                            Systematic gathering of quantitative and qualitative data through surveys, interviews, observations, and program records.
                                        </p>
                                    </div>
                                    
                                    <div style={{
                                        padding: '30px',
                                        backgroundColor: '#f8f9fa',
                                        borderRadius: '8px',
                                        border: '1px solid #e9ecef',
                                        borderLeft: '4px solid #17a2b8'
                                    }}>
                                        <h3 style={{
                                            color: '#0a4f9d',
                                            fontSize: '20px',
                                            fontWeight: '600',
                                            marginBottom: '15px'
                                        }}>
                                            Reporting & Learning
                                        </h3>
                                        <p style={{
                                            fontSize: '16px',
                                            lineHeight: '1.6',
                                            color: '#6c757d',
                                            margin: 0
                                        }}>
                                            Regular reporting to stakeholders and documentation of lessons learned to improve future program design and implementation.
                                        </p>
                                    </div>
                                </div>
                                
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
                                        M&E Framework
                                    </h3>
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-around',
                                        flexWrap: 'wrap',
                                        gap: '20px',
                                        marginTop: '20px'
                                    }}>
                                        <div style={{ textAlign: 'center' }}>
                                            <div style={{
                                                fontSize: '36px',
                                                fontWeight: '700',
                                                color: '#667eea',
                                                marginBottom: '10px'
                                            }}>100+</div>
                                            <div style={{ fontSize: '16px', color: '#6c757d' }}>Annual Reports</div>
                                        </div>
                                        <div style={{ textAlign: 'center' }}>
                                            <div style={{
                                                fontSize: '36px',
                                                fontWeight: '700',
                                                color: '#28a745',
                                                marginBottom: '10px'
                                            }}>50K+</div>
                                            <div style={{ fontSize: '16px', color: '#6c757d' }}>Data Points</div>
                                        </div>
                                        <div style={{ textAlign: 'center' }}>
                                            <div style={{
                                                fontSize: '36px',
                                                fontWeight: '700',
                                                color: '#ffc107',
                                                marginBottom: '10px'
                                            }}>95%</div>
                                            <div style={{ fontSize: '16px', color: '#6c757d' }}>Accuracy Rate</div>
                                        </div>
                                        <div style={{ textAlign: 'center' }}>
                                            <div style={{
                                                fontSize: '36px',
                                                fontWeight: '700',
                                                color: '#17a2b8',
                                                marginBottom: '10px'
                                            }}>24/7</div>
                                            <div style={{ fontSize: '16px', color: '#6c757d' }}>Real-time Monitoring</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <Footer />
        </>
    );
};

export default MonitoringEvaluation;
