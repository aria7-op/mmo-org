import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';

const CookieConsent = () => {
    const [show, setShow] = useState(false);

    useEffect(() => {
        const consent = localStorage.getItem('cookieConsent');
        if (!consent) {
            setShow(true);
        }
    }, []);

    const acceptAll = () => {
        const preferences = {
            necessary: true,
            analytics: true,
            marketing: true,
            functional: true
        };
        localStorage.setItem('cookieConsent', 'accepted');
        localStorage.setItem('cookiePreferences', JSON.stringify(preferences));
        setShow(false);
        toast.success('Cookie preferences saved');
    };

    const acceptNecessary = () => {
        const preferences = {
            necessary: true,
            analytics: false,
            marketing: false,
            functional: false
        };
        localStorage.setItem('cookieConsent', 'accepted');
        localStorage.setItem('cookiePreferences', JSON.stringify(preferences));
        setShow(false);
    };

    const customize = () => {
        window.location.href = '/cookies-settings';
    };

    if (!show) return null;

    return (
        <div className="cookie-consent-banner" style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: '#fff',
            padding: '20px',
            boxShadow: '0 -2px 10px rgba(0,0,0,0.1)',
            zIndex: 9999
        }}>
            <div className="container">
                <div className="row align-items-center">
                    <div className="col-lg-8">
                        <h5>We use cookies</h5>
                        <p className="mb-0">
                            This website uses cookies to enhance your browsing experience and analyze 
                            website traffic. By clicking "Accept All", you consent to our use of cookies. 
                            <Link to="/privacy-policy" className="ms-2">Learn more</Link>
                        </p>
                    </div>
                    <div className="col-lg-4 text-end">
                        <button 
                            onClick={acceptNecessary} 
                            className="btn btn-outline-secondary me-2"
                        >
                            Necessary Only
                        </button>
                        <button 
                            onClick={customize} 
                            className="btn btn-outline-primary me-2"
                        >
                            Customize
                        </button>
                        <button 
                            onClick={acceptAll} 
                            className="btn btn-primary"
                        >
                            Accept All
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CookieConsent;



