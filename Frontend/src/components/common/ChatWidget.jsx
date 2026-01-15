import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

const ChatWidget = () => {
    const { t } = useTranslation();
    const [isOpen, setIsOpen] = useState(false);

    const toggleChat = () => {
        setIsOpen(!isOpen);
    };

    const openWhatsApp = () => {
        window.open('https://wa.me/93779752121', '_blank');
    };

    const openMessenger = () => {
        window.open('https://m.me/MissionMindOrg', '_blank');
    };

    return (
        <>
            <style>{`
                .chat-widget {
                    position: fixed;
                    bottom: 20px;
                    right: 20px;
                    z-index: 1000;
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    display: flex;
                    flex-direction: column;
                    align-items: flex-end;
                    gap: 10px;
                }
                
                .chat-button {
                    width: 50px;
                    height: 50px;
                    border-radius: 12px;
                    background: linear-gradient(135deg, #25D366 0%, #128C7E 100%);
                    border: none;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 4px 20px rgba(37, 211, 102, 0.3);
                    transition: all 0.3s ease;
                    position: relative;
                }
                
                .chat-button:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 25px rgba(37, 211, 102, 0.4);
                }
                
                .chat-button.pulse {
                    animation: pulse 2s infinite;
                }
                
                @keyframes pulse {
                    0% {
                        box-shadow: 0 0 0 0 rgba(37, 211, 102, 0.7);
                    }
                    70% {
                        box-shadow: 0 0 0 10px rgba(37, 211, 102, 0);
                    }
                    100% {
                        box-shadow: 0 0 0 0 rgba(37, 211, 102, 0);
                    }
                }
                
                .chat-tooltip {
                    position: absolute;
                    bottom: 60px;
                    right: 0;
                    background: #333;
                    color: white;
                    padding: 8px 12px;
                    border-radius: 8px;
                    font-size: 14px;
                    white-space: nowrap;
                    opacity: 0;
                    visibility: hidden;
                    transition: all 0.3s ease;
                }
                
                .chat-tooltip::after {
                    content: '';
                    position: absolute;
                    top: 100%;
                    right: 20px;
                    border: 5px solid transparent;
                    border-top-color: #333;
                }
                
                .chat-button:hover .chat-tooltip {
                    opacity: 1;
                    visibility: visible;
                }
                
                .chat-options {
                    position: absolute;
                    bottom: 70px;
                    right: 0;
                    background: white;
                    border-radius: 12px;
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
                    padding: 12px;
                    min-width: 200px;
                    opacity: 0;
                    visibility: hidden;
                    transform: translateY(10px);
                    transition: all 0.3s ease;
                }
                
                .chat-options.show {
                    opacity: 1;
                    visibility: visible;
                    transform: translateY(0);
                }
                
                .chat-option {
                    display: flex;
                    align-items: center;
                    padding: 10px;
                    border-radius: 8px;
                    cursor: pointer;
                    transition: background 0.2s ease;
                    text-decoration: none;
                    color: #333;
                    margin-bottom: 8px;
                }
                
                .chat-option:last-child {
                    margin-bottom: 0;
                }
                
                .chat-option:hover {
                    background: #f5f5f5;
                }
                
                .chat-option-icon {
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-right: 12px;
                    font-size: 18px;
                }
                
                .chat-option-text {
                    flex: 1;
                }
                
                .chat-option-title {
                    font-weight: 600;
                    font-size: 14px;
                    margin-bottom: 2px;
                }
                
                .chat-option-desc {
                    font-size: 12px;
                    color: #666;
                }
                
                .whatsapp-icon {
                    background: #25D366;
                    color: white;
                }
                
                .messenger-icon {
                    background: #0084FF;
                    color: white;
                }
                
                @media (max-width: 768px) {
                    .chat-widget {
                        bottom: 15px;
                        right: 15px;
                    }
                    
                    .chat-button {
                        width: 45px;
                        height: 45px;
                    }
                    
                    .chat-options {
                        right: -10px;
                        min-width: 180px;
                    }
                }
            `}</style>
            
            <div className="chat-widget">
                <div className={`chat-options ${isOpen ? 'show' : ''}`}>
                    <a 
                        href="https://wa.me/93779752121" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="chat-option"
                        onClick={openWhatsApp}
                    >
                        <div className="chat-option-icon whatsapp-icon">
                            <i className="fab fa-whatsapp"></i>
                        </div>
                        <div className="chat-option-text">
                            <div className="chat-option-title">WhatsApp</div>
                            <div className="chat-option-desc">Chat on WhatsApp</div>
                        </div>
                    </a>
                    
                    <a 
                        href="https://m.me/MissionMindOrg" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="chat-option"
                        onClick={openMessenger}
                    >
                        <div className="chat-option-icon messenger-icon">
                            <i className="fab fa-facebook-messenger"></i>
                        </div>
                        <div className="chat-option-text">
                            <div className="chat-option-title">Messenger</div>
                            <div className="chat-option-desc">Chat on Facebook</div>
                        </div>
                    </a>
                </div>
                
                <button 
                    className={`chat-button pulse ${isOpen ? 'open' : ''}`}
                    onClick={toggleChat}
                    aria-label="Need Help? Chat with us"
                >
                    <i className={`fas ${isOpen ? 'fa-times' : 'fa-comments'}`} style={{ 
                        color: 'white', 
                        fontSize: '24px',
                        transition: 'transform 0.3s ease'
                    }}></i>
                    <div className="chat-tooltip">
                        {t('chat.chatWithUs', 'Chat with Us')}
                    </div>
                </button>
            </div>
        </>
    );
};

export default ChatWidget;
