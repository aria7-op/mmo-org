import React, { useState, useEffect } from 'react';
import MainMenu from './MainMenu';
import OffCanvasMenu from './OffCanvasMenu';
import { HashLink as Link } from 'react-router-hash-link';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

const HeaderMenuV1 = () => {
    const { i18n, t } = useTranslation();
    const navigate = useNavigate();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    const [totalDonations, setTotalDonations] = useState(0);

    useEffect(() => {
        // Get total donations from localStorage (update as donations are made)
        const getDonationStats = () => {
            const storedStats = localStorage.getItem('donationStats');
            if (storedStats) {
                try {
                    const stats = JSON.parse(storedStats);
                    setTotalDonations(stats.totalAmount || 0);
                } catch (e) {
                    setTotalDonations(0);
                }
            }
        };

        getDonationStats();

        // Listen for donation updates
        window.addEventListener('donationUpdated', getDonationStats);
        return () => window.removeEventListener('donationUpdated', getDonationStats);
    }, []);

    const handleDonateClick = () => {
        navigate('/donation');
    };

    return (
        <>
            <div className={`hd-sec home1 ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr', width: '100%', maxWidth: '100%', margin: 0, padding: 0 }}>
                <div className={`menu ${isRTL ? 'rtl-direction' : ''}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <div className="container" style={{ maxWidth: '1170px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                        <div style={{ flex: 1 }}>
                            <MainMenu />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                            {/* Donation Button with Dynamic Amount */}
                            <button
                                onClick={handleDonateClick}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '10px',
                                    background: 'linear-gradient(135deg, #f5b51e 0%, #f5a500 100%)',
                                    color: '#fff',
                                    border: 'none',
                                    padding: '10px 18px',
                                    borderRadius: '25px',
                                    cursor: 'pointer',
                                    fontSize: '15px',
                                    fontWeight: '700',
                                    transition: 'all 0.3s ease',
                                    boxShadow: '0 4px 15px rgba(245, 181, 30, 0.4)',
                                    letterSpacing: '0.5px'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.background = 'linear-gradient(135deg, #f5a500 0%, #f59000 100%)';
                                    e.currentTarget.style.transform = 'translateY(-3px)';
                                    e.currentTarget.style.boxShadow = '0 8px 25px rgba(245, 181, 30, 0.5)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.background = 'linear-gradient(135deg, #f5b51e 0%, #f5a500 100%)';
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.boxShadow = '0 4px 15px rgba(245, 181, 30, 0.4)';
                                }}
                            >
                                <i className="fas fa-hand-holding-heart" style={{ 
                                    fontSize: '18px',
                                    animation: 'pulse 2s infinite'
                                }}></i>
                                <span>{t('header.donate', 'Donate')}</span>
                                {totalDonations > 0 && (
                                    <span style={{
                                        background: 'rgba(255, 255, 255, 0.25)',
                                        padding: '4px 10px',
                                        borderRadius: '12px',
                                        fontSize: '13px',
                                        fontWeight: '700',
                                        backdropFilter: 'blur(10px)',
                                        border: '1px solid rgba(255, 255, 255, 0.3)'
                                    }}>
                                        ${totalDonations.toFixed(2)}
                                    </span>
                                )}
                            </button>

                            {/* Pulse Animation Style */}
                            <style>{`
                                @keyframes pulse {
                                    0%, 100% {
                                        opacity: 1;
                                        transform: scale(1);
                                    }
                                    50% {
                                        opacity: 0.85;
                                        transform: scale(1.1);
                                    }
                                }
                            `}</style>

                            <div className="offcanvas-menu-area d-lg-none">
                                <OffCanvasMenu />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default HeaderMenuV1;