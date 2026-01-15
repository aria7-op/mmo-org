import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import MenuSearch from './MenuSearch';
import LanguageSwitcher from '../common/LanguageSwitcher';
import OffCanvasMenu from './OffCanvasMenu';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { IMAGE_BASE_URL, API_BASE_URL, API_ENDPOINTS } from '../../config/api.config';

const HeaderMiddleV1 = () => {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    const [logoUrl, setLogoUrl] = useState(`${IMAGE_BASE_URL}/logo/logo.png`);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLogo = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.ABOUT}`);
                const data = await response.json();
                
                if (data.success && data.data?.logoUrl) {
                    setLogoUrl(data.data.logoUrl);
                }
            } catch (error) {
                console.error('Error fetching logo:', error);
                // Keep default logo on error
            } finally {
                setLoading(false);
            }
        };

        fetchLogo();
    }, []);

    const handleDonateClick = () => {
        navigate('/donation');
    };

    return (
        <>
            <div className={`hd-middle-sec ${isRTL ? 'rtl-direction' : ''}`} style={{ width: '100%', maxWidth: '100%', margin: 0, padding: '8px 0', background: '#fff', direction: isRTL ? 'rtl' : 'ltr' }}>
                <div className="container" style={{ maxWidth: '1170px', margin: '0 auto' }}>
                    <div className="row align-items-center">
                        <div className={`col-md-6 ${isRTL ? 'text-end' : 'text-start'}`}>
                            <div className="logo">
                                <Link to="/">
                                    <img 
                                        src={logoUrl} 
                                        alt={t('header.logoAlt')} 
                                        style={{ 
                                            maxHeight: '50px',
                                            width: 'auto',
                                            objectFit: 'contain',
                                            transition: 'opacity 0.3s ease'
                                        }}
                                        onError={(e) => {
                                            // Fallback to default logo if API logo fails
                                            e.target.src = `${IMAGE_BASE_URL}/logo/logo.png`;
                                        }}
                                    />
                                </Link>
                            </div>
                        </div>
                        <div className={`col-md-6 ${isRTL ? 'text-start' : 'text-end'}`}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '15px' }}>
                                {/* Mobile Menu Button */}
                                <div className="d-lg-none mobile-menu-btn">
                                    <OffCanvasMenu />
                                </div>
                                {/* Donate Button */}
                                <button
                                    onClick={handleDonateClick}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        background: 'linear-gradient(135deg, #f5b51e 0%, #f5a500 100%)',
                                        color: '#fff',
                                        border: 'none',
                                        padding: '6px 12px',
                                        borderRadius: '16px',
                                        cursor: 'pointer',
                                        fontSize: '11px',
                                        fontWeight: '700',
                                        transition: 'all 0.3s ease',
                                        boxShadow: '0 2px 8px rgba(245, 181, 30, 0.4)',
                                        letterSpacing: '0.5px'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.background = 'linear-gradient(135deg, #f5a500 0%, #f59000 100%)';
                                        e.currentTarget.style.transform = 'translateY(-1px)';
                                        e.currentTarget.style.boxShadow = '0 4px 15px rgba(245, 181, 30, 0.5)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.background = 'linear-gradient(135deg, #f5b51e 0%, #f5a500 100%)';
                                        e.currentTarget.style.transform = 'translateY(0)';
                                        e.currentTarget.style.boxShadow = '0 2px 8px rgba(245, 181, 30, 0.4)';
                                    }}
                                >
                                    <i className="fas fa-hand-holding-heart" style={{ 
                                        fontSize: '12px'
                                    }}></i>
                                    <span>{t('header.donate', 'Donate')}</span>
                                </button>
                                <MenuSearch />
                                <div className="language-switcher-wrapper-middle">
                                    <LanguageSwitcher />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default HeaderMiddleV1;

