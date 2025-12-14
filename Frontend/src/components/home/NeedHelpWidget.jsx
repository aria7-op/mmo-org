import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

const NeedHelpWidget = () => {
    const { t } = useTranslation();
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <div 
                className="need-help-widget"
                style={{
                    position: 'fixed',
                    bottom: '20px',
                    right: '20px',
                    zIndex: 9998
                }}
            >
                {isOpen && (
                    <div className="need-help-popup" style={{
                        position: 'absolute',
                        bottom: '70px',
                        right: '0',
                        width: '300px',
                        backgroundColor: '#fff',
                        borderRadius: '10px',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
                        padding: '20px'
                    }}>
                        <h5 style={{ marginBottom: '15px', color: '#0f68bb' }}>Need Help?</h5>
                        <p style={{ fontSize: '14px', marginBottom: '15px' }}>
                            Get in touch with us via WhatsApp or Facebook Messenger
                        </p>
                        <div className="help-buttons">
                            <a 
                                href="https://wa.me/93779752121" 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="btn btn-success btn-sm w-100 mb-2"
                                style={{ backgroundColor: '#25D366' }}
                            >
                                <i className="fab fa-whatsapp me-2"></i>
                                WhatsApp Business
                            </a>
                            <a 
                                href="https://m.me/MissionMindOrg" 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="btn btn-primary btn-sm w-100"
                                style={{ backgroundColor: '#0084FF' }}
                            >
                                <i className="fab fa-facebook-messenger me-2"></i>
                                Facebook Messenger
                            </a>
                        </div>
                        <button 
                            onClick={() => setIsOpen(false)}
                            className="btn btn-link btn-sm mt-2"
                            style={{ fontSize: '12px', padding: 0 }}
                        >
                            Close
                        </button>
                    </div>
                )}
                
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="need-help-button"
                    style={{
                        width: '60px',
                        height: '60px',
                        borderRadius: '50%',
                        backgroundColor: '#0f68bb',
                        color: '#fff',
                        border: 'none',
                        fontSize: '24px',
                        cursor: 'pointer',
                        boxShadow: '0 4px 15px rgba(15, 104, 187, 0.4)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                    aria-label="Need Help?"
                >
                    <i className="fa fa-question"></i>
                </button>
            </div>
        </>
    );
};

export default NeedHelpWidget;



